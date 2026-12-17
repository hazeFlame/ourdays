"use client";

import { useEffect, useRef } from "react";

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
export function FallingPetals({ className }: { className?: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const season = currentSeason();
		let width = 0;
		let height = 0;
		let petals: Petal[] = [];
		let sparkles: Sparkle[] = [];
		let raf = 0;
		let running = true;

		const spawnPetal = (initial: boolean): Petal => ({
			x: Math.random() * width,
			y: initial ? Math.random() * height : -24,
			size: 5 + Math.random() * 9,
			speed: 0.25 + Math.random() * 0.55,
			sway: 14 + Math.random() * 30,
			swaySpeed: 0.004 + Math.random() * 0.008,
			phase: Math.random() * Math.PI * 2,
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 0.02,
			color: SEASON_COLORS[season][Math.floor(Math.random() * SEASON_COLORS[season].length)],
			alpha: 0.18 + Math.random() * 0.4,
		});

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = rect.width;
			height = rect.height;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			const petalCount = Math.min(42, Math.max(16, Math.floor(width / 34)));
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
			if (season === "winter" || season === "summer") {
				// Snowflakes and fireflies are soft glowing orbs.
				const radius = season === "winter" ? petal.size * 0.32 : petal.size * 0.22;
				const glow = season === "summer"
					? 0.55 + 0.45 * Math.sin(time * 0.004 + petal.phase)
					: 1;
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

			for (const petal of petals) {
				petal.y += season === "summer" ? -petal.speed * 0.55 : petal.speed;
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
