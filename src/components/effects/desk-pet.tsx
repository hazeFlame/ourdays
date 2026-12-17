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
const EYES = [
	{ x: 262, y: 254 },
	{ x: 395, y: 240 },
	{ x: 562, y: 244 },
	{ x: 662, y: 254 },
];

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
	const dragRef = useRef<{ dx: number; dy: number; moved: boolean; lastX: number } | null>(null);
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
			let nextBlink = performance.now() + 1800 + Math.random() * 2600;
			let blinkStart = 0;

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

			const frame = (now: number) => {
				if (disposed) return;
				const t = now / 1000;
				// gaze spring
				const look = lookRef.current;
				look.x += (look.tx - look.x) * 0.06;
				look.y += (look.ty - look.y) * 0.06;
				// blink envelope
				let blink = 0;
				if (now >= nextBlink) {
					blinkStart = now;
					nextBlink = now + 2200 + Math.random() * 3200;
				}
				const blinkElapsed = now - blinkStart;
				if (blinkElapsed < 220) blink = Math.sin((blinkElapsed / 220) * Math.PI);

				ctx.clearRect(0, 0, W, H);
				// breathing body
				const breathe = reduceMotion ? 0 : Math.sin(t * 1.7) * 0.008;
				ctx.save();
				ctx.translate(W / 2, H);
				ctx.scale(1 + breathe * 0.6, 1 + breathe);
				ctx.translate(-W / 2, -H);
				ctx.drawImage(img, 0, 0, W, H);
				ctx.restore();

				if (!reduceMotion) {
					const wag = Math.sin(t * 5.2) * 0.09;
					drawLayer(layers.tailLeft, LAYERS.tailLeft, wag, 0, 0);
					drawLayer(layers.tailRight, LAYERS.tailRight, -wag, 0, 0);
					const swayL = Math.sin(t * 1.15) * 0.022 + look.x * 0.035;
					const swayR = Math.sin(t * 1.15 + 1.4) * 0.022 + look.x * 0.035;
					const headDx = look.x * 7;
					const headDy = look.y * 4 + Math.sin(t * 1.7) * 1.6;
					drawLayer(layers.headLeft, LAYERS.headLeft, swayL, headDx, headDy);
					drawLayer(layers.headRight, LAYERS.headRight, swayR, headDx, headDy);
					// straw hat with spring lag behind the left head
					const hatTarget = swayL * 1.6 + Math.sin(t * 2.3) * 0.012;
					hatVelocity += (hatTarget - hatAngle) * 0.045;
					hatVelocity *= 0.82;
					hatAngle += hatVelocity;
					drawLayer(layers.hat, LAYERS.hat, hatAngle, headDx, headDy - 1);
					// blink: fur-coloured lids over the eyes
					if (blink > 0.03) {
						for (const eye of EYES) {
							const ex = (eye.x + headDx) * s;
							const ey = (eye.y + headDy) * s;
							ctx.save();
							ctx.globalAlpha = blink;
							ctx.fillStyle = "#33302e";
							ctx.beginPath();
							ctx.ellipse(ex, ey, 17 * s, 20 * s, 0, 0, Math.PI * 2);
							ctx.fill();
							ctx.strokeStyle = "#1c1917";
							ctx.lineWidth = Math.max(1.4, 3.4 * s);
							ctx.lineCap = "round";
							ctx.beginPath();
							ctx.arc(ex, ey - 4 * s, 13 * s, Math.PI * 0.15, Math.PI * 0.85);
							ctx.stroke();
							ctx.restore();
						}
					}
				}
				if (!reduceMotion && !document.hidden) {
					raf = requestAnimationFrame(frame);
				} else if (!reduceMotion) {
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
		};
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
		setDragging(false);
		setTilt(0);
		if (!drag) return;
		jump();
		if (drag.moved) {
			persist(state);
		} else {
			say();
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
