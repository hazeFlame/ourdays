"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";

import { useHearts } from "@/components/effects/use-hearts";
import { useBirthdayMode } from "@/lib/birthday";
import { cn } from "@/lib/utils";

/**
 * Site-wide floating "send a heart" button (bottom-right).
 * Clicking posts to /api/hearts and fires a full-screen Three.js
 * particle burst: rose-gold particles gather into a heart, then scatter.
 */

type Burst = { id: number; multiplier: number; origin: { x: number; y: number } };

function heartPoint(t: number): [number, number] {
	const x = 16 * Math.sin(t) ** 3;
	const y =
		13 * Math.cos(t) -
		5 * Math.cos(2 * t) -
		2 * Math.cos(3 * t) -
		Math.cos(4 * t);
	return [x / 17, y / 17];
}

function makeSprite(draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
	const size = 64;
	const canvas = document.createElement("canvas");
	canvas.width = size;
	canvas.height = size;
	const ctx = canvas.getContext("2d")!;
	draw(ctx, size);
	return canvas;
}

function ThreeBurst({
	multiplier,
	origin,
	onDone,
}: {
	multiplier: number;
	origin: { x: number; y: number };
	onDone: () => void;
}) {
	const mountRef = useRef<HTMLDivElement>(null);
	const [vignette, setVignette] = useState(0);

	useEffect(() => {
		const fadeIn = requestAnimationFrame(() => setVignette(1));
		const fadeOut = window.setTimeout(() => setVignette(0), 1900);
		let disposed = false;
		let raf = 0;
		const disposeRef = { current: undefined as (() => void) | undefined };
		void (async () => {
			const THREE = await import("three");
			if (disposed || !mountRef.current) return;
			const mount = mountRef.current;
			const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
			renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
			renderer.setSize(window.innerWidth, window.innerHeight);
			mount.appendChild(renderer.domElement);
			const scene = new THREE.Scene();
			const camera = new THREE.PerspectiveCamera(
				50,
				window.innerWidth / window.innerHeight,
				0.1,
				100,
			);
			camera.position.z = 14;
			const viewH = 2 * Math.tan((25 * Math.PI) / 180) * 14;
			const viewW = viewH * camera.aspect;
			// Button position in world space — particles erupt from here.
			const ox = (origin.x / window.innerWidth - 0.5) * viewW;
			const oy = (0.5 - origin.y / window.innerHeight) * viewH;
			const mobile = window.innerWidth < 640;
			const heartScale = mobile ? 3.1 : 4.4;

			const softDot = new THREE.CanvasTexture(
				makeSprite((ctx, size) => {
					const g = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
					g.addColorStop(0, "rgba(255,255,255,1)");
					g.addColorStop(0.35, "rgba(255,255,255,0.85)");
					g.addColorStop(1, "rgba(255,255,255,0)");
					ctx.fillStyle = g;
					ctx.fillRect(0, 0, size, size);
				}),
			);
			const heartSprite = new THREE.CanvasTexture(
				makeSprite((ctx, size) => {
					ctx.translate(size/2, size/2);
					ctx.scale(size/34, size/34);
					ctx.fillStyle = "rgba(255,255,255,0.95)";
					ctx.beginPath();
					ctx.moveTo(0, 9);
					ctx.bezierCurveTo(-15, -4, -8, -14, 0, -6);
					ctx.bezierCurveTo(8, -14, 15, -4, 0, 9);
					ctx.fill();
				}),
			);

			type Layer = {
				points: InstanceType<typeof THREE.Points>;
				material: InstanceType<typeof THREE.PointsMaterial>;
				targets: Float32Array;
				controls: Float32Array;
				seeds: Float32Array;
				count: number;
				baseSize: number;
			};
			const layers: Layer[] = [];
			const rose = new THREE.Color("#e2547a");
			const pink = new THREE.Color("#f2a7bb");
			const gold = new THREE.Color("#e9c07a");
			const white = new THREE.Color("#fff6ea");

			const buildLayer = (
				count: number,
				size: number,
				texture: InstanceType<typeof THREE.CanvasTexture>,
				heartOffset: [number, number],
				heartSize: number,
				goldBias: number,
				outlineOnly = false,
			) => {
				const targets = new Float32Array(count * 3);
				const controls = new Float32Array(count * 3);
				const seeds = new Float32Array(count);
				const colors = new Float32Array(count * 3);
				const positions = new Float32Array(count * 3);
				for (let i = 0; i < count; i++) {
					const t = Math.random() * Math.PI * 2;
					const outline = outlineOnly || Math.random() < 0.42;
					const fill = outline ? 0.97 + Math.random() * 0.05 : Math.sqrt(Math.random()) * 0.9;
					const [hx, hy] = heartPoint(t);
					targets[i*3] = hx * heartSize * fill + heartOffset[0];
					targets[i*3+1] = hy * heartSize * fill + heartOffset[1];
					targets[i*3+2] = (Math.random() - 0.5) * 1.1;
					// Eruption control point: fountain up-left from the button.
					const spread = Math.random();
					controls[i*3] = ox + (targets[i*3] - ox) * 0.25 + (Math.random() - 0.7) * 3.2;
					controls[i*3+1] = oy + 2.2 + spread * 3.4;
					controls[i*3+2] = (Math.random() - 0.5) * 2;
					positions[i*3] = ox; positions[i*3+1] = oy; positions[i*3+2] = 0;
					seeds[i] = Math.random();
					const r = Math.random();
					const color = outline
						? (r < 0.45 + goldBias ? gold : white)
						: r < 0.5 ? rose : r < 0.8 ? pink : gold;
					colors[i*3] = color.r; colors[i*3+1] = color.g; colors[i*3+2] = color.b;
				}
				const geometry = new THREE.BufferGeometry();
				geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
				geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
				const material = new THREE.PointsMaterial({
					size, map: texture, vertexColors: true, transparent: true,
					opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
					sizeAttenuation: true,
				});
				const points = new THREE.Points(geometry, material);
				scene.add(points);
				layers.push({ points, material, targets, controls, seeds, count, baseSize: size });
			};

			const base = mobile ? 0.55 : 1;
			const goldBias = multiplier > 1 ? 0.3 : 0;
			buildLayer(Math.round(650 * base), 0.16, softDot, [0, 0.5], heartScale, goldBias);
			buildLayer(Math.round(420 * base), 0.3, softDot, [0, 0.5], heartScale, goldBias);
			buildLayer(Math.round(160 * base), 0.55, softDot, [0, 0.5], heartScale, goldBias, true);
			buildLayer(Math.round(46 * base), 0.42, heartSprite, [0, 0.5], heartScale * 1.06, goldBias);
			if (multiplier > 1) {
				// Birthday: a second, smaller golden heart beside the first.
				buildLayer(Math.round(380 * base), 0.24, softDot, [heartScale * 0.95, heartScale * 0.62], heartScale * 0.42, 0.55);
				buildLayer(Math.round(30 * base), 0.36, heartSprite, [-heartScale * 0.9, heartScale * 0.55], heartScale * 0.5, 0.4);
			}

			// Glow pulse ring at the button.
			const ring = new THREE.Mesh(
				new THREE.RingGeometry(0.32, 0.4, 48),
				new THREE.MeshBasicMaterial({
					color: "#f2a7bb", transparent: true, opacity: 0.9,
					blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
				}),
			);
			ring.position.set(ox, oy, 0);
			scene.add(ring);

			const startedAt = performance.now();
			const duration = 2850;
			const easeOut = (x: number) => 1 - (1 - x) ** 3;
			const easeInOut = (x: number) => x < 0.5 ? 4*x**3 : 1 - (-2*x + 2)**3 / 2;

			const tick = (now: number) => {
				if (disposed) return;
				const e = (now - startedAt) / duration;
				// Phases: erupt+gather 0–0.42 · heartbeat hold 0.42–0.72 · stardust 0.72–1
				const gather = easeInOut(Math.min(1, e / 0.42));
				const beatPhase = Math.max(0, Math.min(1, (e - 0.42) / 0.3));
				const beat = e > 0.42 && e < 0.72
					? 1 + Math.abs(Math.sin(beatPhase * Math.PI * 2)) * 0.07 * Math.sin(beatPhase * Math.PI)
					: 1;
				const dissolve = Math.max(0, (e - 0.72) / 0.28);
				for (const layer of layers) {
					const pos = layer.points.geometry.attributes.position as InstanceType<typeof THREE.BufferAttribute>;
					const arr = pos.array as Float32Array;
					for (let i = 0; i < layer.count; i++) {
						const j = i * 3;
						const stagger = Math.min(1, Math.max(0, gather * 1.25 - layer.seeds[i] * 0.25));
						const k = easeOut(stagger);
						// Quadratic bezier: button → fountain control → heart target.
						const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
						let x = a * ox + b * layer.controls[j] + c * layer.targets[j];
						let y = a * oy + b * layer.controls[j+1] + c * layer.targets[j+1];
						let z = b * layer.controls[j+2] + c * layer.targets[j+2];
						// Heartbeat around the heart centre + inner shimmer drift.
						x = layer.targets[j] * 0 + x * beat;
						y = 0.5 + (y - 0.5) * beat + Math.sin(now / 700 + layer.seeds[i] * 12) * 0.03 * gather;
						if (dissolve > 0) {
							const d = dissolve * dissolve;
							x += Math.sin(layer.seeds[i] * 40 + dissolve * 5) * d * 1.4;
							y += d * (1.6 + layer.seeds[i] * 2.4);
							z += d * (layer.seeds[i] - 0.5) * 2;
						}
						arr[j] = x; arr[j+1] = y; arr[j+2] = z;
					}
					pos.needsUpdate = true;
					layer.material.opacity =
						Math.min(1, e / 0.12) * (dissolve > 0 ? Math.max(0, 1 - dissolve * 1.15) : 0.95);
					layer.material.size = layer.baseSize * (1 + Math.sin(now / 260) * 0.12);
					layer.points.rotation.y = Math.sin(e * Math.PI) * 0.16;
				}
				const ringK = Math.min(1, e / 0.22);
				ring.scale.setScalar(1 + easeOut(ringK) * 7);
				(ring.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = 0.9 * (1 - ringK);
				renderer.render(scene, camera);
				if (e < 1) raf = requestAnimationFrame(tick);
				else onDone();
			};
			raf = requestAnimationFrame(tick);

			return () => {
				cancelAnimationFrame(raf);
				for (const layer of layers) {
					layer.points.geometry.dispose();
					layer.material.dispose();
				}
				ring.geometry.dispose();
				(ring.material as InstanceType<typeof THREE.MeshBasicMaterial>).dispose();
				softDot.dispose();
				heartSprite.dispose();
				renderer.dispose();
				mount.removeChild(renderer.domElement);
			};
		})().then((cleanup) => {
			if (disposed) cleanup?.();
			else if (cleanup) disposeRef.current = cleanup;
		});
		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
			cancelAnimationFrame(fadeIn);
			window.clearTimeout(fadeOut);
			disposeRef.current?.();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
			<div
				className="absolute inset-0 transition-opacity duration-700"
				style={{
					opacity: vignette,
					background:
						"radial-gradient(ellipse at center, transparent 42%, rgba(43,16,32,0.42) 100%)",
				}}
			/>
			<div ref={mountRef} className="absolute inset-0" />
		</div>
	);
}

function CssBurst({ onDone }: { onDone: () => void }) {
	useEffect(() => {
		const timer = window.setTimeout(onDone, 900);
		return () => window.clearTimeout(timer);
	}, [onDone]);
	return (
		<div aria-hidden className="pointer-events-none fixed right-10 bottom-24 z-[70]">
			{Array.from({ length: 7 }).map((_, i) => (
				<Heart
					key={i}
					className="animate-heart-pop absolute size-5 fill-rose text-rose"
					style={{
						left: `${(i - 3) * 16}px`,
						animationDelay: `${i * 60}ms`,
					}}
				/>
			))}
		</div>
	);
}

export function FloatingHeart() {
	const { stats, sendHeart, rateLimited } = useHearts();
	const birthday = useBirthdayMode();
	const [bursts, setBursts] = useState<Burst[]>([]);
	const idRef = useRef(0);

	const removeBurst = useCallback((id: number) => {
		setBursts((current) => current.filter((b) => b.id !== id));
	}, []);

	const [pop, setPop] = useState(0);
	const [displayTotal, setDisplayTotal] = useState<number | null>(null);
	const shownTotal = displayTotal ?? stats?.total ?? null;
	useEffect(() => {
		if (stats && displayTotal === null) {
			const timer = window.setTimeout(() => setDisplayTotal(stats.total), 0);
			return () => window.clearTimeout(timer);
		}
		if (!stats || displayTotal === null || displayTotal === stats.total) return;
		const step = stats.total > displayTotal ? 1 : -1;
		const timer = window.setTimeout(
			() => setDisplayTotal((c) => (c === null ? stats.total : c + step)),
			90,
		);
		return () => window.clearTimeout(timer);
	}, [stats, displayTotal]);

	const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
		void sendHeart();
		setPop((p) => p + 1);
		const rect = event.currentTarget.getBoundingClientRect();
		idRef.current += 1;
		const id = idRef.current;
		setBursts((current) => [
			...current.slice(-2),
			{
				id,
				multiplier: birthday ? 2 : 1,
				origin: { x: rect.left + 30, y: rect.top + rect.height / 2 },
			},
		]);
	};

	const reduceMotion =
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	return (
		<>
			{bursts.map((burst) =>
				reduceMotion ? (
					<CssBurst key={burst.id} onDone={() => removeBurst(burst.id)} />
				) : (
					<ThreeBurst
						key={burst.id}
						multiplier={burst.multiplier}
						origin={burst.origin}
						onDone={() => removeBurst(burst.id)}
					/>
				),
			)}
			<button
				type="button"
				onClick={onClick}
				aria-label="送一颗心"
				className={cn(
					"group fixed right-4 bottom-4 z-40 flex items-center gap-2.5 border-2 border-ink bg-paper/90 py-2 pr-4 pl-3 shadow-rose-soft backdrop-blur transition-transform hover:-translate-y-0.5 active:scale-95 sm:right-6 sm:bottom-6 dark:border-paper dark:bg-night-900/90",
				)}
			>
				<span
					key={pop}
					className={cn(
						"relative grid size-10 place-items-center rounded-full bg-gradient-to-br from-rose to-gold text-white shadow-rose-glow",
						pop > 0 && "pet-jump",
					)}
				>
					<Heart className="animate-heartbeat size-5 fill-current" />
					<span className="absolute inset-0 animate-ping rounded-full bg-rose/30 [animation-duration:2.2s]" />
				</span>
				<span className="text-left leading-tight">
					<span className="block text-micro font-semibold tracking-[0.25em] text-muted-foreground uppercase">
						Send Love
					</span>
					<span className="block font-serif text-sm font-semibold">
						{rateLimited ? "慢一点，心要溢出来了" : "送一颗心"}
						{stats ? (
							<span className="ml-1.5 font-mono text-xs text-rose tabular-nums">
								{shownTotal}
							</span>
						) : null}
					</span>
				</span>
			</button>
		</>
	);
}
