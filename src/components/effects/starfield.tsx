"use client";

import { useEffect, useRef } from "react";

type Star = {
	x: number;
	y: number;
	radius: number;
	phase: number;
	speed: number;
	depth: number;
};

type Meteor = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
};

/**
 * A deep starfield with twinkling stars, gentle mouse parallax
 * and the occasional shooting star to make a wish on.
 */
export function Starfield({ className }: { className?: string }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		let width = 0;
		let height = 0;
		let stars: Star[] = [];
		let meteors: Meteor[] = [];
		let raf = 0;
		let running = true;
		let pointerX = 0;
		let pointerY = 0;
		let smoothX = 0;
		let smoothY = 0;
		let nextMeteorAt = performance.now() + 2600;

		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = rect.width;
			height = rect.height;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const count = Math.min(260, Math.floor((width * height) / 5200));
			stars = Array.from({ length: count }, () => ({
				x: Math.random() * width,
				y: Math.random() * height,
				radius: 0.4 + Math.random() * 1.5,
				phase: Math.random() * Math.PI * 2,
				speed: 0.008 + Math.random() * 0.03,
				depth: 0.3 + Math.random() * 0.7,
			}));
		};

		const spawnMeteor = () => {
			const fromLeft = Math.random() < 0.5;
			meteors.push({
				x: fromLeft ? Math.random() * width * 0.5 : width * 0.5 + Math.random() * width * 0.5,
				y: Math.random() * height * 0.35,
				vx: (fromLeft ? 1 : -1) * (5.5 + Math.random() * 3.5),
				vy: 3.2 + Math.random() * 2,
				life: 0,
				maxLife: 70 + Math.random() * 40,
			});
		};

		const draw = (time: number) => {
			ctx.clearRect(0, 0, width, height);
			smoothX += (pointerX - smoothX) * 0.04;
			smoothY += (pointerY - smoothY) * 0.04;

			for (const star of stars) {
				const twinkle = reduceMotion
					? 0.8
					: 0.35 + 0.65 * Math.abs(Math.sin(time * star.speed + star.phase));
				const x = star.x + smoothX * 22 * star.depth;
				const y = star.y + smoothY * 14 * star.depth;
				ctx.fillStyle = `rgba(255, 244, 230, ${0.85 * twinkle})`;
				ctx.beginPath();
				ctx.arc(x, y, star.radius, 0, Math.PI * 2);
				ctx.fill();
				if (star.radius > 1.55) {
					ctx.fillStyle = `rgba(255, 214, 224, ${0.16 * twinkle})`;
					ctx.beginPath();
					ctx.arc(x, y, star.radius * 3.4, 0, Math.PI * 2);
					ctx.fill();
				}
			}

			if (!reduceMotion) {
				if (time > nextMeteorAt) {
					spawnMeteor();
					nextMeteorAt = time + 3800 + Math.random() * 5200;
				}
				meteors = meteors.filter((meteor) => meteor.life < meteor.maxLife);
				for (const meteor of meteors) {
					meteor.life += 1;
					meteor.x += meteor.vx;
					meteor.y += meteor.vy;
					const fade = Math.sin((meteor.life / meteor.maxLife) * Math.PI);
					const tailX = meteor.x - meteor.vx * 14;
					const tailY = meteor.y - meteor.vy * 14;
					const gradient = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
					gradient.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
					gradient.addColorStop(0.35, `rgba(255, 205, 220, ${0.55 * fade})`);
					gradient.addColorStop(1, "rgba(255, 205, 220, 0)");
					ctx.strokeStyle = gradient;
					ctx.lineWidth = 2;
					ctx.lineCap = "round";
					ctx.beginPath();
					ctx.moveTo(meteor.x, meteor.y);
					ctx.lineTo(tailX, tailY);
					ctx.stroke();
				}
			}

			if (running && !reduceMotion) raf = requestAnimationFrame(draw);
		};

		const onPointerMove = (event: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			pointerX = (event.clientX - rect.left) / rect.width - 0.5;
			pointerY = (event.clientY - rect.top) / rect.height - 0.5;
		};

		const onVisibility = () => {
			if (document.hidden) {
				running = false;
				cancelAnimationFrame(raf);
			} else if (!running && !reduceMotion) {
				running = true;
				raf = requestAnimationFrame(draw);
			}
		};

		resize();
		raf = requestAnimationFrame(draw);
		window.addEventListener("resize", resize);
		window.addEventListener("pointermove", onPointerMove);
		document.addEventListener("visibilitychange", onVisibility);

		return () => {
			running = false;
			cancelAnimationFrame(raf);
			window.removeEventListener("resize", resize);
			window.removeEventListener("pointermove", onPointerMove);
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
