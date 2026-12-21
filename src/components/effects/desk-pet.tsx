"use client";

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
	type PointerEvent as ReactPointerEvent,
} from "react";
import { usePathname } from "next/navigation";
import { Heart, PawPrint, X } from "lucide-react";

import { PUPPIES_IMAGE } from "@/components/effects/puppies-image";
import { isChristmasMode } from "@/lib/christmas";
import { cn } from "@/lib/utils";

/**
 * Live2D-style desk pet: the two puppies (restored from the early
 * PuppiesMascot) as a layered canvas rig — breathing body, independent
 * head sway, mouse-follow gaze, blinking, spring-lagged straw hat,
 * wagging tails. Draggable, click for whispers, closable.
 * (A real .moc3 needs Cubism Editor; this is the web-rig equivalent.)
 */

const QUOTES = [
	"汪！带着相机记录每一个有你的普通日子 📸",
	"熊熊帽子很暖和，但有你在身边更暖和 🧸❤️",
	"遇见你，是所有美好的开始 🐶🐾",
	"今晚也要一起看烟花吗？✨",
	"汪！点右下角，送她一颗心吧 💌",
	"路过的人都送心了，你也来一颗？",
];

const STORAGE_KEY = "ourdays:puppies-pet";
// Cutout coordinate space (894x723). Regions measured on the artwork.
const SRC_W = 894;
const LAYERS = {
	tailLeft: { x: 0, y: 410, w: 150, h: 215, pivotX: 128, pivotY: 560 },
	tailRight: { x: 748, y: 415, w: 146, h: 200, pivotX: 772, pivotY: 555 },
	headLeft: { x: 78, y: 96, w: 410, h: 322, pivotX: 290, pivotY: 400 },
	headRight: { x: 442, y: 0, w: 430, h: 428, pivotX: 655, pivotY: 410 },
	hat: { x: 52, y: 0, w: 438, h: 292, pivotX: 285, pivotY: 250 },
};
const EYES_LEFT = [
	{ x: 262, y: 254 },
	{ x: 395, y: 240 },
];
const EYES_RIGHT = [
	{ x: 562, y: 244 },
	{ x: 662, y: 254 },
];
const MOUTH_RIGHT = { x: 614, y: 338 };
const CAMERA = { x: 302, y: 528 };

type PetAction =
	| "lookAround" // left: fast glances
	| "hopSpin" // left: bouncy little spin
	| "photo" // left: camera flash
	| "doze" // right: sleepy nodding
	| "yawn" // right: big yawn
	| "nuzzle" // right: leans into left
	| "meet" // pair: gaze + heart between
	| "contagious" // pair: yawn spreads
	| "peek" // right peeks after left is clicked
	| "lift"; // right: slow head lift when clicked

type PetState = { x: number; y: number; hidden: boolean };

function makeLayer(
	img: HTMLImageElement,
	region: { x: number; y: number; w: number; h: number },
): HTMLCanvasElement {
	const scale = img.naturalWidth / SRC_W;
	const canvas = document.createElement("canvas");
	canvas.width = Math.round(region.w * scale);
	canvas.height = Math.round(region.h * scale);
	const ctx = canvas.getContext("2d")!;
	ctx.drawImage(
		img,
		region.x * scale,
		region.y * scale,
		region.w * scale,
		region.h * scale,
		0,
		0,
		canvas.width,
		canvas.height,
	);
	// Feather the crop edges with an elliptical mask so layers blend.
	ctx.globalCompositeOperation = "destination-in";
	const grad = ctx.createRadialGradient(
		canvas.width / 2,
		canvas.height / 2,
		Math.min(canvas.width, canvas.height) * 0.32,
		canvas.width / 2,
		canvas.height / 2,
		Math.max(canvas.width, canvas.height) * 0.62,
	);
	grad.addColorStop(0, "rgba(0,0,0,1)");
	grad.addColorStop(0.82, "rgba(0,0,0,1)");
	grad.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = grad;
	ctx.save();
	ctx.translate(canvas.width / 2, canvas.height / 2);
	ctx.scale(1, canvas.height / canvas.width);
	ctx.beginPath();
	ctx.arc(0, 0, canvas.width / 2, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	return canvas;
}

export function DeskPet() {
	const pathname = usePathname();
	const ready = useSyncExternalStore(
		() => () => {},
		() => true,
		() => false,
	);
	const [state, setState] = useState<PetState>(() => {
		const fallback: PetState = { x: 14, y: -1, hidden: false };
		if (typeof window === "undefined") return fallback;
		try {
			const raw = window.localStorage.getItem(STORAGE_KEY);
			if (!raw) return fallback;
			const saved = JSON.parse(raw) as Partial<PetState>;
			return {
				x: typeof saved.x === "number" ? saved.x : fallback.x,
				y: typeof saved.y === "number" ? saved.y : fallback.y,
				hidden: saved.hidden === true,
			};
		} catch {
			return fallback;
		}
	});
	const [dragging, setDragging] = useState(false);
	const [tilt, setTilt] = useState(0);
	const [jumping, setJumping] = useState(false);
	const [bubble, setBubble] = useState<string | null>(null);
	const [hearts, setHearts] = useState<number[]>([]);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const quoteIndex = useRef(0);
	const dragRef = useRef<{ dx: number; dy: number; moved: boolean; lastX: number; side: "left" | "right" } | null>(null);
	const bubbleTimer = useRef<number | undefined>(undefined);
	const lookRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
	const petSize = useRef(168);

	const persist = useCallback((next: PetState) => {
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
		} catch {
			// private mode etc.
		}
	}, []);

	const say = useCallback(() => {
		quoteIndex.current = (quoteIndex.current + 1) % QUOTES.length;
		setBubble(QUOTES[quoteIndex.current]);
		window.clearTimeout(bubbleTimer.current);
		bubbleTimer.current = window.setTimeout(() => setBubble(null), 4200);
	}, []);

	const sayText = useCallback((text: string, ms = 2200) => {
		setBubble(text);
		window.clearTimeout(bubbleTimer.current);
		bubbleTimer.current = window.setTimeout(() => setBubble(null), ms);
	}, []);
	const sayTextRef = useRef(sayText);
	useEffect(() => {
		sayTextRef.current = sayText;
	}, [sayText]);
	const actionRef = useRef<(action: PetAction) => void>(() => {});
	const draggingRef = useRef(false);

	// Occasional auto-whisper.
	useEffect(() => {
		if (!ready || state.hidden) return;
		const timer = window.setInterval(() => {
			if (Math.random() < 0.45 && !document.hidden) say();
		}, 30000);
		return () => window.clearInterval(timer);
	}, [ready, state.hidden, say]);

	// Mouse-follow gaze target.
	useEffect(() => {
		const onMove = (event: MouseEvent) => {
			const canvas = canvasRef.current;
			if (!canvas) return;
			const rect = canvas.getBoundingClientRect();
			const cx = rect.left + rect.width / 2;
			const cy = rect.top + rect.height / 2;
			lookRef.current.tx = Math.max(-1, Math.min(1, (event.clientX - cx) / 420));
			lookRef.current.ty = Math.max(-1, Math.min(1, (event.clientY - cy) / 420));
		};
		window.addEventListener("mousemove", onMove, { passive: true });
		return () => window.removeEventListener("mousemove", onMove);
	}, []);

	// The rig render loop.
	useEffect(() => {
		if (!ready || state.hidden) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const img = new Image();
		let raf = 0;
		let disposed = false;
		img.onload = () => {
			if (disposed) return;
			const layers = {
				tailLeft: makeLayer(img, LAYERS.tailLeft),
				tailRight: makeLayer(img, LAYERS.tailRight),
				headLeft: makeLayer(img, LAYERS.headLeft),
				headRight: makeLayer(img, LAYERS.headRight),
				hat: makeLayer(img, LAYERS.hat),
			};
			const W = canvas.width;
			const H = canvas.height;
			const s = W / SRC_W;
			let hatAngle = 0;
			let hatVelocity = 0;
			// Independent blinks: left quick & frequent, right slow & rare.
			const blinkL = { next: performance.now() + 1200, start: 0 };
			const blinkR = { next: performance.now() + 2600, start: 0 };
			// Action scheduler: each dog has its own personality & tempo.
			let action: PetAction | null = null;
			let actionStart = 0;
			let nextAction = performance.now() + 3500 + Math.random() * 3000;
			const DUR: Record<PetAction, number> = {
				lookAround: 1600, hopSpin: 900, photo: 1100, doze: 4200,
				yawn: 2000, nuzzle: 2600, meet: 2400, contagious: 3200,
				peek: 1500, lift: 1600,
			};
			const startAction = (next: PetAction) => {
				action = next;
				actionStart = performance.now();
				if (next === "photo") sayTextRef.current("咔嚓！这一刻归我啦 📸", 2000);
				if (next === "yawn" || next === "contagious")
					sayTextRef.current("哈啊~ 好困哦…", 2400);
				if (next === "doze") sayTextRef.current("熊熊帽子好暖…眯一会儿 💤", 3000);
			};
			actionRef.current = startAction;
			const pickAction = (): PetAction => {
				const pool: PetAction[] = [
					"lookAround", "lookAround", "hopSpin", "photo",
					"doze", "doze", "yawn", "nuzzle", "meet", "contagious",
				];
				return pool[Math.floor(Math.random() * pool.length)];
			};
			const env = (p: number) => Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);

			const drawLayer = (
				layer: HTMLCanvasElement,
				region: (typeof LAYERS)[keyof typeof LAYERS],
				angle: number,
				dx: number,
				dy: number,
			) => {
				ctx.save();
				ctx.translate((region.pivotX + dx) * s, (region.pivotY + dy) * s);
				ctx.rotate(angle);
				ctx.drawImage(
					layer,
					(region.x - region.pivotX) * s,
					(region.y - region.pivotY) * s,
					region.w * s,
					region.h * s,
				);
				ctx.restore();
			};

			const drawLids = (eyes: typeof EYES_LEFT, amount: number, dx: number, dy: number) => {
				if (amount <= 0.03) return;
				for (const eye of eyes) {
					const ex = (eye.x + dx) * s;
					const ey = (eye.y + dy) * s;
					ctx.save();
					ctx.globalAlpha = Math.min(1, amount);
					ctx.fillStyle = "#33302e";
					ctx.beginPath();
					ctx.ellipse(ex, ey, 17 * s, 20 * s * Math.min(1, amount + 0.25), 0, 0, Math.PI * 2);
					ctx.fill();
					ctx.strokeStyle = "#1c1917";
					ctx.lineWidth = Math.max(1.4, 3.4 * s);
					ctx.lineCap = "round";
					ctx.beginPath();
					ctx.arc(ex, ey - 4 * s, 13 * s, Math.PI * 0.15, Math.PI * 0.85);
					ctx.stroke();
					ctx.restore();
				}
			};

			const drawHeart = (x: number, y: number, size: number, alpha: number) => {
				ctx.save();
				ctx.globalAlpha = alpha;
				ctx.fillStyle = "#d96c82";
				ctx.translate(x * s, y * s);
				ctx.scale(size * s, size * s);
				ctx.beginPath();
				ctx.moveTo(0, 0.35);
				ctx.bezierCurveTo(-0.9, -0.35, -0.45, -1, 0, -0.45);
				ctx.bezierCurveTo(0.45, -1, 0.9, -0.35, 0, 0.35);
				ctx.fill();
				ctx.restore();
			};

			const frame = (now: number) => {
				if (disposed) return;
				const t = now / 1000;
				const look = lookRef.current;
				// Left dog reacts fast, right dog trails dreamily.
				look.x += (look.tx - look.x) * 0.09;
				look.y += (look.ty - look.y) * 0.09;

				if (!reduceMotion && !action && now >= nextAction && !document.hidden) {
					startAction(pickAction());
				}
				let p = 0;
				if (action) {
					p = (now - actionStart) / DUR[action];
					if (p >= 1) {
						action = null;
						nextAction = now + 2600 + Math.random() * 4200;
						p = 0;
					}
				}
				const e = action ? env(p) : 0;

				// Per-dog motion offsets.
				let lAngle = 0, lDx = 0, lDy = 0; // left head extra
				let rAngle = 0, rDx = 0, rDy = 0; // right head extra
				let lidL = 0, lidR = 0, yawnOpen = 0, flash = 0, meetHeart = 0;
				let bounce = 0;
				if (action === "lookAround") {
					lDx = Math.sin(p * Math.PI * 4) * 16 * e;
					lAngle = Math.sin(p * Math.PI * 4) * 0.07 * e;
				} else if (action === "hopSpin") {
					bounce = Math.abs(Math.sin(p * Math.PI * 2)) * -14 * e;
					lAngle = Math.sin(p * Math.PI * 2) * 0.16 * e;
					lDy = bounce;
				} else if (action === "photo") {
					lDy = 10 * e; // leans in, raising the camera
					lAngle = -0.04 * e;
					flash = p > 0.35 && p < 0.75 ? env((p - 0.35) / 0.4) : 0;
					rDx = -6 * e; // right dog glances over
				} else if (action === "doze") {
					lidR = 0.72 * e;
					rDy = (Math.sin(p * Math.PI * 3) * 0.5 + 0.5) * 13 * e; // nodding
					rAngle = 0.05 * e;
				} else if (action === "yawn") {
					yawnOpen = e;
					lidR = 0.85 * e;
					rDy = -6 * e;
				} else if (action === "contagious") {
					yawnOpen = p < 0.5 ? env(p * 2) : 0;
					lidR = 0.85 * (p < 0.5 ? env(p * 2) : 0);
					lidL = p >= 0.45 ? 0.8 * env((p - 0.45) / 0.55) : 0; // left catches it
				} else if (action === "nuzzle") {
					rDx = -26 * e;
					rAngle = -0.1 * e;
					lAngle = 0.05 * e;
					meetHeart = e;
				} else if (action === "meet") {
					lDx = 14 * e; lAngle = 0.08 * e;
					rDx = -14 * e; rAngle = -0.08 * e;
					meetHeart = e;
				} else if (action === "peek") {
					rDy = -16 * e;
					rDx = -10 * e;
				} else if (action === "lift") {
					rDy = -12 * Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5) * (p < 0.7 ? 1 : env(p));
					lidR = 0.3 * (1 - e);
					lDx = 8 * e; // left dog looks over too
				}
				// Dragging: left kicks & wiggles, right clings & trembles.
				if (draggingRef.current && !reduceMotion) {
					lAngle += Math.sin(t * 16) * 0.06;
					lDy += Math.abs(Math.sin(t * 13)) * -6;
					rAngle += Math.sin(t * 34) * 0.012;
					rDx += Math.sin(t * 30) * 1.6;
				}

				// Blinks (independent tempos).
				const blinkAmount = (b: typeof blinkL, gap: () => number, dur: number) => {
					if (now >= b.next) { b.start = now; b.next = now + gap(); }
					const el = now - b.start;
					return el < dur ? Math.sin((el / dur) * Math.PI) : 0;
				};
				lidL = Math.max(lidL, reduceMotion ? 0 : blinkAmount(blinkL, () => 1600 + Math.random() * 2200, 180));
				lidR = Math.max(lidR, reduceMotion ? 0 : blinkAmount(blinkR, () => 3200 + Math.random() * 3600, 320));

				ctx.clearRect(0, 0, W, H);
				// Breathing: shared body, slow & deep (right dog's rhythm).
				const breathe = reduceMotion ? 0 : Math.sin(t * 1.25) * 0.01;
				ctx.save();
				ctx.translate(W / 2, H + bounce * s);
				ctx.scale(1 + breathe * 0.6, 1 + breathe);
				ctx.translate(-W / 2, -H);
				ctx.drawImage(img, 0, 0, W, H);
				ctx.restore();

				if (!reduceMotion) {
					// Tails: left wags fast, right slow.
					drawLayer(layers.tailLeft, LAYERS.tailLeft, Math.sin(t * 8.5) * 0.13, 0, bounce);
					drawLayer(layers.tailRight, LAYERS.tailRight, Math.sin(t * 2.6 + 1) * 0.06, 0, 0);
					// Heads: left bouncy & quick, right soft & slow.
					const swayL = Math.sin(t * 1.9) * 0.03 + look.x * 0.045 + lAngle;
					const swayR = Math.sin(t * 0.8 + 1.4) * 0.018 + look.x * 0.025 + rAngle;
					const lHeadDx = look.x * 9 + lDx;
					const lHeadDy = look.y * 5 + Math.sin(t * 2.6) * 2.4 + lDy;
					const rHeadDx = look.x * 5 + rDx;
					const rHeadDy = look.y * 3 + Math.sin(t * 1.25) * 1.8 + rDy;
					drawLayer(layers.headLeft, LAYERS.headLeft, swayL, lHeadDx, lHeadDy);
					drawLayer(layers.headRight, LAYERS.headRight, swayR, rHeadDx, rHeadDy);
					// Straw hat: springy, bounces with the left dog.
					const hatTarget = swayL * 1.7 + Math.sin(t * 3.4) * 0.02;
					hatVelocity += (hatTarget - hatAngle) * 0.06;
					hatVelocity *= 0.8;
					hatAngle += hatVelocity;
					drawLayer(layers.hat, LAYERS.hat, hatAngle, lHeadDx, lHeadDy - 1 - Math.abs(Math.sin(t * 2.6)) * 2);
					drawLids(EYES_LEFT, lidL, lHeadDx, lHeadDy);
					drawLids(EYES_RIGHT, lidR, rHeadDx, rHeadDy);
					// Yawn mouth.
					if (yawnOpen > 0.05) {
						ctx.save();
						ctx.globalAlpha = yawnOpen;
						ctx.fillStyle = "#7c4a4a";
						ctx.beginPath();
						ctx.ellipse(
							(MOUTH_RIGHT.x + rHeadDx) * s,
							(MOUTH_RIGHT.y + rHeadDy) * s,
							17 * s, 24 * s * yawnOpen, 0, 0, Math.PI * 2,
						);
						ctx.fill();
						ctx.fillStyle = "#e8a0a8";
						ctx.beginPath();
						ctx.ellipse(
							(MOUTH_RIGHT.x + rHeadDx) * s,
							(MOUTH_RIGHT.y + rHeadDy + 10 * yawnOpen) * s,
							10 * s, 8 * s * yawnOpen, 0, 0, Math.PI * 2,
						);
						ctx.fill();
						ctx.restore();
					}
					// Camera flash starburst.
					if (flash > 0.03) {
						const fx = (CAMERA.x + lDx * 0.4) * s;
						const fy = (CAMERA.y + lDy * 0.4) * s;
						ctx.save();
						ctx.globalAlpha = flash;
						ctx.strokeStyle = "#ffd76a";
						ctx.lineWidth = Math.max(1.6, 4 * s);
						ctx.lineCap = "round";
						for (let i = 0; i < 8; i++) {
							const a = (i / 8) * Math.PI * 2 + 0.4;
							const r1 = 16 * s, r2 = (44 + flash * 26) * s;
							ctx.beginPath();
							ctx.moveTo(fx + Math.cos(a) * r1, fy + Math.sin(a) * r1);
							ctx.lineTo(fx + Math.cos(a) * r2, fy + Math.sin(a) * r2);
							ctx.stroke();
						}
						ctx.fillStyle = "#fff7d6";
						ctx.beginPath();
						ctx.arc(fx, fy, 13 * s, 0, Math.PI * 2);
						ctx.fill();
						ctx.restore();
					}
					// Little heart between them when they cuddle / meet eyes.
					if (meetHeart > 0.05) {
						drawHeart(447, 215 - meetHeart * 26, 30 + meetHeart * 10, meetHeart);
					}
					// Christmas: a little Santa hat on the right puppy.
					if (isChristmasMode()) {
						ctx.save();
						ctx.translate((662 + rHeadDx) * s, (84 + rHeadDy) * s);
						ctx.rotate(swayR + 0.16);
						ctx.scale(s, s);
						ctx.fillStyle = "#c0392b";
						ctx.beginPath();
						ctx.moveTo(-78, 0);
						ctx.quadraticCurveTo(-30, -86, 58, -78);
						ctx.quadraticCurveTo(112, -72, 104, -18);
						ctx.quadraticCurveTo(40, -34, 78, 0);
						ctx.closePath();
						ctx.fill();
						ctx.fillStyle = "#fffaf2";
						ctx.beginPath();
						ctx.ellipse(0, 2, 84, 19, 0, 0, Math.PI * 2);
						ctx.fill();
						ctx.beginPath();
						ctx.arc(106, -14, 21, 0, Math.PI * 2);
						ctx.fill();
						ctx.restore();
					}
				}
				if (!reduceMotion) {
					raf = requestAnimationFrame(frame);
				}
			};
			raf = requestAnimationFrame(frame);
		};
		img.src = PUPPIES_IMAGE;
		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
		};
	}, [ready, state.hidden]);

	if (pathname?.startsWith("/admin")) return null;
	if (!ready) return null;

	if (state.hidden) {
		return (
			<button
				type="button"
				aria-label="把小狗俩叫回来"
				onClick={() => {
					const next = { ...state, hidden: false };
					setState(next);
					persist(next);
				}}
				className="fixed bottom-4 left-4 z-40 grid size-10 place-items-center rounded-full border-2 border-ink bg-paper/90 text-rose shadow-rose-soft backdrop-blur transition-transform hover:-translate-y-0.5 sm:bottom-6 sm:left-6 dark:border-paper dark:bg-night-900/90"
			>
				<PawPrint className="size-5" />
			</button>
		);
	}

	const jump = () => {
		setJumping(true);
		window.setTimeout(() => setJumping(false), 450);
	};

	const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
		const rect = event.currentTarget.getBoundingClientRect();
		petSize.current = rect.width;
		dragRef.current = {
			dx: event.clientX - rect.left,
			dy: event.clientY - rect.top,
			moved: false,
			lastX: event.clientX,
			side: event.clientX - rect.left < rect.width / 2 ? "left" : "right",
		};
		draggingRef.current = true;
		event.currentTarget.setPointerCapture(event.pointerId);
		setDragging(true);
	};

	const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		if (!drag) return;
		const size = petSize.current;
		const x = Math.min(Math.max(0, event.clientX - drag.dx), window.innerWidth - size);
		const y = Math.min(
			Math.max(0, event.clientY - drag.dy),
			window.innerHeight - size * 0.82,
		);
		if (Math.abs(event.clientX - drag.lastX) > 2) drag.moved = true;
		setTilt(Math.max(-14, Math.min(14, (event.clientX - drag.lastX) * 1.0)));
		drag.lastX = event.clientX;
		setState((current) => ({ ...current, x, y }));
	};

	const onPointerUp = () => {
		const drag = dragRef.current;
		dragRef.current = null;
		draggingRef.current = false;
		setDragging(false);
		setTilt(0);
		if (!drag) return;
		jump();
		if (drag.moved) {
			persist(state);
		} else if (drag.side === "left") {
			// Photographer dog: snap a photo; sleepy dog peeks over after.
			actionRef.current("photo");
			window.setTimeout(() => actionRef.current("peek"), 1250);
			const stamp = Date.now();
			setHearts((current) => [...current.slice(-4), stamp]);
			window.setTimeout(
				() => setHearts((current) => current.filter((h) => h !== stamp)),
				1100,
			);
		} else {
			// Sleepy dog: slow half-beat lift, then a whisper.
			actionRef.current("lift");
			window.setTimeout(() => say(), 650);
			const stamp = Date.now();
			setHearts((current) => [...current.slice(-4), stamp]);
			window.setTimeout(
				() => setHearts((current) => current.filter((h) => h !== stamp)),
				1100,
			);
		}
	};

	return (
		<div
			className="group fixed z-40 touch-none select-none"
			style={state.y < 0 ? { left: state.x, bottom: 10 } : { left: state.x, top: state.y }}
		>
			{bubble ? (
				<div className="absolute bottom-full left-0 mb-1 w-52 border border-ink bg-paper/95 p-3 shadow-rose-soft backdrop-blur dark:border-paper dark:bg-night-900/95">
					<button
						type="button"
						aria-label="关闭悄悄话"
						onClick={() => setBubble(null)}
						className="absolute top-1.5 right-1.5 text-muted-foreground hover:text-foreground"
					>
						<X className="size-3.5" />
					</button>
					<p className="mb-1 flex items-center gap-1.5 text-micro font-semibold tracking-[0.2em] text-rose uppercase">
						<Heart className="size-3 fill-rose" />
						小狗俩的悄悄话
					</p>
					<p className="pr-3 font-serif text-xs leading-relaxed">{bubble}</p>
				</div>
			) : null}
			{hearts.map((stamp) => (
				<Heart
					key={stamp}
					aria-hidden
					className="animate-heart-pop pointer-events-none absolute -top-2 left-1/2 size-5 fill-rose text-rose"
				/>
			))}
			<div
				role="button"
				aria-label="小狗俩，可拖动，点击听悄悄话"
				tabIndex={0}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onKeyDown={(event) => {
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						jump();
						say();
					}
				}}
				className={cn(
					"relative w-[128px] cursor-grab drop-shadow-[0_14px_18px_rgba(0,0,0,0.22)] active:cursor-grabbing sm:w-[168px]",
					jumping && "pet-jump",
					dragging && "scale-x-[0.97] scale-y-[1.03]",
				)}
				style={{
					transform: `rotate(${tilt}deg)`,
					transition: dragging ? "none" : "transform 300ms ease",
				}}
			>
				<canvas
					ref={canvasRef}
					width={512}
					height={414}
					className="block h-auto w-full"
					aria-label="戴草帽小狗与戴熊帽小狗"
				/>
				{/* 心动小红点提示 */}
				<span className="absolute top-1 right-3 flex size-3.5">
					<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose opacity-75" />
					<span className="relative inline-flex size-3.5 rounded-full border-2 border-paper bg-rose" />
				</span>
			</div>
			<button
				type="button"
				aria-label="把小狗俩藏起来"
				onClick={() => {
					const next = { ...state, hidden: true };
					setState(next);
					persist(next);
				}}
				className="absolute -top-2 -left-2 grid size-5 place-items-center rounded-full border border-ink/50 bg-paper text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus:opacity-100 dark:border-paper/50 dark:bg-night-900"
			>
				<X className="size-3" />
			</button>
		</div>
	);
}
