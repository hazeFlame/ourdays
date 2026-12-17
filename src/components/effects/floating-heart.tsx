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

type Burst = { id: number; multiplier: number };

function heartPoint(t: number): [number, number] {
	const x = 16 * Math.sin(t) ** 3;
	const y =
		13 * Math.cos(t) -
		5 * Math.cos(2 * t) -
		2 * Math.cos(3 * t) -
		Math.cos(4 * t);
	return [x / 17, y / 17];
}

function ThreeBurst({ multiplier, onDone }: { multiplier: number; onDone: () => void }) {
	const mountRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		let disposed = false;
		let raf = 0;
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

			const count = 900 * multiplier;
			const targets = new Float32Array(count * 3);
			const starts = new Float32Array(count * 3);
			const colors = new Float32Array(count * 3);
			const palette = ["#d96c82", "#e8a5b2", "#c5a880", "#ffd9a0"].map(
				(c) => new THREE.Color(c),
			);
			for (let i = 0; i < count; i++) {
				const t = Math.random() * Math.PI * 2;
				const fill = Math.sqrt(Math.random()) * 0.92;
				const [hx, hy] = heartPoint(t);
				targets[i * 3] = hx * 4.6 * fill;
				targets[i * 3 + 1] = hy * 4.6 * fill + 0.4;
				targets[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
				const angle = Math.random() * Math.PI * 2;
				const radius = 6 + Math.random() * 7;
				starts[i * 3] = Math.cos(angle) * radius;
				starts[i * 3 + 1] = Math.sin(angle) * radius * 0.7;
				starts[i * 3 + 2] = (Math.random() - 0.5) * 4;
				const color = palette[i % palette.length];
				colors[i * 3] = color.r;
				colors[i * 3 + 1] = color.g;
				colors[i * 3 + 2] = color.b;
			}
			const geometry = new THREE.BufferGeometry();
			geometry.setAttribute("position", new THREE.BufferAttribute(starts.slice(), 3));
			geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
			const material = new THREE.PointsMaterial({
				size: 0.14,
				vertexColors: true,
				transparent: true,
				opacity: 0.95,
				depthWrite: false,
				blending: THREE.AdditiveBlending,
			});
			const points = new THREE.Points(geometry, material);
			scene.add(points);

			const startedAt = performance.now();
			const duration = 2100;
			const easeOut = (x: number) => 1 - (1 - x) ** 3;
			const tick = (now: number) => {
				if (disposed) return;
				const elapsed = (now - startedAt) / duration;
				const pos = geometry.attributes.position as InstanceType<
					typeof THREE.BufferAttribute
				>;
				const arr = pos.array as Float32Array;
				for (let i = 0; i < count; i++) {
					const j = i * 3;
					if (elapsed < 0.45) {
						const k = easeOut(elapsed / 0.45);
						arr[j] = starts[j] + (targets[j] - starts[j]) * k;
						arr[j + 1] = starts[j + 1] + (targets[j + 1] - starts[j + 1]) * k;
						arr[j + 2] = starts[j + 2] + (targets[j + 2] - starts[j + 2]) * k;
					} else {
						const k = (elapsed - 0.45) / 0.55;
						const spread = 1 + k * k * 2.4;
						arr[j] = targets[j] * spread;
						arr[j + 1] = targets[j + 1] * spread + k * 2.2;
						arr[j + 2] = targets[j + 2] * spread;
					}
				}
				pos.needsUpdate = true;
				material.opacity = elapsed < 0.55 ? 0.95 : Math.max(0, 0.95 * (1 - (elapsed - 0.55) / 0.45));
				points.rotation.y = Math.sin(elapsed * Math.PI) * 0.35;
				renderer.render(scene, camera);
				if (elapsed < 1) {
					raf = requestAnimationFrame(tick);
				} else {
					onDone();
				}
			};
			raf = requestAnimationFrame(tick);

			return () => {
				cancelAnimationFrame(raf);
				geometry.dispose();
				material.dispose();
				renderer.dispose();
				mount.removeChild(renderer.domElement);
			};
		})().then((cleanup) => {
			if (disposed) cleanup?.();
			else if (cleanup) disposeRef.current = cleanup;
		});
		const disposeRef = { current: undefined as (() => void) | undefined };
		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
			disposeRef.current?.();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div
			ref={mountRef}
			aria-hidden
			className="pointer-events-none fixed inset-0 z-[70]"
		/>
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

	const onClick = () => {
		void sendHeart();
		idRef.current += 1;
		const id = idRef.current;
		setBursts((current) => [
			...current.slice(-2),
			{ id, multiplier: birthday ? 2 : 1 },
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
				<span className="relative grid size-10 place-items-center rounded-full bg-gradient-to-br from-rose to-gold text-white shadow-rose-glow">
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
								{stats.total}
							</span>
						) : null}
					</span>
				</span>
			</button>
		</>
	);
}
