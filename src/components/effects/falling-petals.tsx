"use client";

import { useEffect, useRef } from "react";

import { isBirthdayMode } from "@/lib/birthday";
import { isChristmasMode } from "@/lib/christmas";

type Petal = {
	x: number;
	y: number;
	size: number;
	speed: number;
	sway: number;
	swaySpeed: number;
	phase: number;
	rotation: number;
	rotationSpeed: number;
	color: string;
	alpha: number;
	/** Winter only: 0 = far away, 1 = close to the camera. */
	depth: number;
	sprite: number;
	flipPhase: number;
	flipSpeed: number;
};

type Sparkle = {
	x: number;
	y: number;
	radius: number;
	phase: number;
	speed: number;
};

const PETAL_COLORS = [
	"217, 108, 130", // rose
	"232, 165, 178", // soft pink
	"197, 168, 128", // warm gold, matching --primary
	"240, 201, 205", // pale blush
];

export type Season = "spring" | "summer" | "autumn" | "winter";

export function currentSeason(date = new Date()): Season {
	const month = date.getMonth() + 1;
	if (month >= 3 && month <= 5) return "spring";
	if (month >= 6 && month <= 8) return "summer";
	if (month >= 9 && month <= 11) return "autumn";
	return "winter";
}

const SEASON_COLORS: Record<Season, string[]> = {
	spring: PETAL_COLORS,
	summer: ["255, 226, 150", "255, 240, 190", "214, 195, 169"],
	autumn: ["217, 140, 80", "201, 106, 70", "224, 178, 106", "184, 92, 72"],
	winter: ["255, 255, 255", "240, 246, 255", "255, 240, 244"],
};

/**
 * A gentle seasonal canvas: spring petals, summer fireflies,
 * autumn leaves and winter snow, with twinkling sparkles.
 * Purely decorative: pointer-events are disabled and the animation
 * is skipped entirely for visitors who prefer reduced motion.
 */
/**
 * Pre-render a few unique snowflake crystals (six-fold dendrites with
 * side branches) so winter snow looks like real flakes instead of dots.
 * A soft, blurred set is used for flakes close to the camera.
 */
function makeSnowflakeSprites(soft: boolean): HTMLCanvasElement[] {
	const variants: HTMLCanvasElement[] = [];
	for (let variant = 0; variant < 6; variant += 1) {
		const size = 128;
		const canvas = document.createElement("canvas");
		canvas.width = size;
		canvas.height = size;
		const ctx = canvas.getContext("2d");
		if (!ctx) continue;
		ctx.translate(size / 2, size / 2);
		ctx.strokeStyle = "rgba(255,255,255,0.95)";
		ctx.lineCap = "round";
		if (soft) {
			ctx.shadowColor = "rgba(255,255,255,0.9)";
			ctx.shadowBlur = 7;
		}
		const armLength = size * 0.44;
		const branchPairs = 3 + (variant % 3);
		const drawArm = () => {
			ctx.lineWidth = 4.6;
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.lineTo(0, -armLength);
			ctx.stroke();
			for (let i = 1; i <= branchPairs; i += 1) {
				const t = i / (branchPairs + 0.6);
				const y = -armLength * t;
				const branchLength = armLength * 0.42 * (1 - t * 0.72);
				ctx.lineWidth = 3.4 - t * 1.6;
				for (const side of [-1, 1]) {
					ctx.beginPath();
					ctx.moveTo(0, y);
					ctx.lineTo(side * branchLength * 0.72, y - branchLength * 0.72);
					ctx.stroke();
					// Tiny secondary twigs on the longest branches.
					if (i <= 2) {
						ctx.lineWidth = 1.8;
						ctx.beginPath();
						ctx.moveTo(side * branchLength * 0.36, y - branchLength * 0.36);
						ctx.lineTo(side * branchLength * 0.62, y - branchLength * 0.78);
						ctx.stroke();
					}
				}
			}
			// Diamond tip.
			ctx.save();
			ctx.translate(0, -armLength);
			ctx.rotate(Math.PI / 4);
			ctx.fillStyle = "rgba(255,255,255,0.95)";
			const tip = 4.5;
			ctx.fillRect(-tip / 2, -tip / 2, tip, tip);
			ctx.restore();
		};
		for (let arm = 0; arm < 6; arm += 1) {
			ctx.save();
			ctx.rotate((arm * Math.PI) / 3 + variant * 0.13);
			drawArm();
			ctx.restore();
		}
		// Hexagonal heart of the crystal.
		ctx.beginPath();
		for (let i = 0; i < 6; i += 1) {
			const angle = (i * Math.PI) / 3 + Math.PI / 6;
			const x = Math.cos(angle) * 7;
			const y = Math.sin(angle) * 7;
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.closePath();
		ctx.fillStyle = "rgba(255,255,255,0.9)";
		ctx.fill();
		variants.push(canvas);
	}
	return variants;
}

export function FallingPetals({ className }: { className?: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const season = currentSeason();
		const birthday = isBirthdayMode();
		const christmas = isChristmasMode();
		const snowSprites = season === "winter" ? makeSnowflakeSprites(false) : [];
		const snowSpritesSoft = season === "winter" ? makeSnowflakeSprites(true) : [];
		let width = 0;
		let height = 0;
		let petals: Petal[] = [];
		let sparkles: Sparkle[] = [];
		let raf = 0;
		let running = true;

		const spawnPetal = (initial: boolean): Petal => {
			// Depth drives size, speed, opacity and blur, like a camera
			// focused on the middle layer of falling snow.
			const depth = Math.pow(Math.random(), 1.35);
			const winter = season === "winter";
			return {
				x: Math.random() * (width + 80) - 40,
				y: initial ? Math.random() * height : -32,
				size: winter ? 3.5 + depth * depth * 26 : 5 + Math.random() * 9,
				speed: winter ? 0.28 + depth * 1.15 : 0.25 + Math.random() * 0.55,
				sway: winter ? 6 + (1 - depth) * 22 : 14 + Math.random() * 30,
				swaySpeed: 0.004 + Math.random() * 0.008,
				phase: Math.random() * Math.PI * 2,
				rotation: Math.random() * Math.PI * 2,
				rotationSpeed: (Math.random() - 0.5) * (winter ? 0.008 : 0.02),
				color: SEASON_COLORS[season][Math.floor(Math.random() * SEASON_COLORS[season].length)],
				alpha: winter ? 0.3 + depth * 0.62 : 0.18 + Math.random() * 0.4,
				depth,
				sprite: Math.floor(Math.random() * 6),
				flipPhase: Math.random() * Math.PI * 2,
				flipSpeed: 0.0006 + Math.random() * 0.0016,
			};
		};

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = rect.width;
			height = rect.height;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			const petalCount =
				season === "winter"
					? Math.min(110, Math.max(44, Math.floor(width / 13)))
					: Math.min(42, Math.max(16, Math.floor(width / 34)));
			petals = Array.from({ length: petalCount }, () => spawnPetal(true));
			sparkles = Array.from({ length: 36 }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				radius: 0.6 + Math.random() * 1.6,
				phase: Math.random() * Math.PI * 2,
				speed: 0.01 + Math.random() * 0.025,
			}));
		};

		const drawPetal = (petal: Petal, time: number) => {
			const swayX = Math.sin(time * petal.swaySpeed + petal.phase) * petal.sway;
			ctx.save();
			ctx.translate(petal.x + swayX, petal.y);
			ctx.rotate(petal.rotation);
			if (christmas && petal.sprite % 3 === 0 && petal.depth >= 0.32) {
				// Christmas: golden starlight mixed into the snow.
				const r = petal.size * 0.62;
				const twinkle = 0.7 + 0.3 * Math.sin(time * 0.006 + petal.phase);
				ctx.fillStyle = `rgba(233, 192, 122, ${petal.alpha * twinkle})`;
				ctx.beginPath();
				for (let i = 0; i < 8; i += 1) {
					const angle = (i * Math.PI) / 4 - Math.PI / 2;
					const radius = i % 2 === 0 ? r : r * 0.32;
					const x = Math.cos(angle) * radius;
					const y = Math.sin(angle) * radius;
					if (i === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				}
				ctx.closePath();
				ctx.fill();
			} else if (birthday && petal.sprite % 3 === 0 && petal.depth >= 0.32) {
				// Birthday: rose-gold hearts mixed into the snow.
				const r = petal.size * 0.55;
				ctx.fillStyle = petal.sprite % 2 === 0
					? `rgba(217, 108, 130, ${petal.alpha})`
					: `rgba(197, 168, 128, ${petal.alpha})`;
				ctx.beginPath();
				ctx.moveTo(0, r * 0.9);
				ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.5, 0, -r * 0.55);
				ctx.bezierCurveTo(r * 0.7, -r * 1.5, r * 1.6, -r * 0.2, 0, r * 0.9);
				ctx.fill();
			} else if (season === "winter") {
				if (petal.depth < 0.32) {
					// Distant snow: tiny soft grains, out of focus.
					const radius = 0.8 + petal.depth * 3.2;
					const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 2.4);
					gradient.addColorStop(0, `rgba(255,255,255,${petal.alpha})`);
					gradient.addColorStop(1, "rgba(255,255,255,0)");
					ctx.fillStyle = gradient;
					ctx.beginPath();
					ctx.arc(0, 0, radius * 2.4, 0, Math.PI * 2);
					ctx.fill();
				} else {
					// A real crystal, tumbling as it falls: the horizontal
					// squash fakes the flake flipping over in the air.
					const sprite =
						petal.depth > 0.86
							? snowSpritesSoft[petal.sprite % snowSpritesSoft.length]
							: snowSprites[petal.sprite % snowSprites.length];
					if (sprite) {
						const flip = Math.max(
							0.22,
							Math.abs(Math.cos(time * petal.flipSpeed + petal.flipPhase))
						);
						ctx.globalAlpha = petal.alpha;
						ctx.scale(flip, 1);
						const drawSize = petal.size * 2;
						ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
						ctx.globalAlpha = 1;
					}
				}
			} else if (season === "summer") {
				// Fireflies are soft glowing orbs.
				const radius = petal.size * 0.22;
				const glow = 0.55 + 0.45 * Math.sin(time * 0.004 + petal.phase);
				ctx.fillStyle = `rgba(${petal.color}, ${petal.alpha * 0.28 * glow})`;
				ctx.beginPath();
				ctx.arc(0, 0, radius * 2.6, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = `rgba(${petal.color}, ${Math.min(1, petal.alpha + 0.3) * glow})`;
				ctx.beginPath();
				ctx.arc(0, 0, radius, 0, Math.PI * 2);
				ctx.fill();
			} else {
				ctx.fillStyle = `rgba(${petal.color}, ${petal.alpha})`;
				ctx.beginPath();
				// A simple petal or leaf: two quadratic curves meeting at the tips.
				ctx.moveTo(0, -petal.size);
				ctx.quadraticCurveTo(petal.size * 0.85, -petal.size * 0.25, 0, petal.size);
				ctx.quadraticCurveTo(-petal.size * 0.85, -petal.size * 0.25, 0, -petal.size);
				ctx.fill();
			}
			ctx.restore();
		};

		const tick = (time: number) => {
			if (!running) return;
			ctx.clearRect(0, 0, width, height);

			for (const sparkle of sparkles) {
				const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * sparkle.speed + sparkle.phase));
				ctx.fillStyle = `rgba(214, 195, 169, ${0.35 * twinkle})`;
				ctx.beginPath();
				ctx.arc(sparkle.x, sparkle.y, sparkle.radius, 0, Math.PI * 2);
				ctx.fill();
			}

			// Slow breathing gusts, so the snow drifts sideways together.
			const wind =
				season === "winter"
					? Math.sin(time * 0.00013) * 0.4 + Math.sin(time * 0.000041 + 2) * 0.3
					: 0;

			for (const petal of petals) {
				petal.y += season === "summer" ? -petal.speed * 0.55 : petal.speed;
				if (season === "winter") {
					petal.x += wind * (0.25 + petal.depth);
					if (petal.x > width + 44) petal.x = -40;
					if (petal.x < -44) petal.x = width + 40;
				}
				petal.rotation += petal.rotationSpeed;
				if (petal.y > height + 28) Object.assign(petal, spawnPetal(false));
				if (petal.y < -28) {
					Object.assign(petal, spawnPetal(false));
					petal.y = height + 24;
				}
				drawPetal(petal, time);
			}

			raf = requestAnimationFrame(tick);
		};

		const onVisibility = () => {
			if (document.hidden) {
				running = false;
				cancelAnimationFrame(raf);
			} else if (!running) {
				running = true;
				raf = requestAnimationFrame(tick);
			}
		};

		resize();
		raf = requestAnimationFrame(tick);
		window.addEventListener("resize", resize);
		document.addEventListener("visibilitychange", onVisibility);

		return () => {
			running = false;
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", resize);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	return (
		<canvas
			aria-hidden="true"
			className={className}
			ref={canvasRef}
			style={{ pointerEvents: "none" }}
		/>
	);
}
