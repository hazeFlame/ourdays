"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";

import { useHearts } from "./use-hearts";
import { isBirthdayMode } from "@/lib/birthday";

type BurstHeart = {
	id: number;
	x: number;
	drift: number;
	rise: number;
	size: number;
	rotate: number;
	delay: number;
	color: string;
};

const COLORS = ["#d96c82", "#e8a5b2", "#c5a880", "#e5b8a2"];

/**
 * A small "send a heart" button: each tap releases a handful of
 * hearts that float up and fade away, and stores one heart in the
 * database so passers-by can leave their blessing too.
 */
export function HeartBurst() {
	const [hearts, setHearts] = useState<BurstHeart[]>([]);
	const { stats, sendHeart, rateLimited } = useHearts();
	const nextId = useRef(0);
	const reduceMotion = useReducedMotion();

	const burst = useCallback(() => {
		void sendHeart();
		if (reduceMotion) return;
		const fresh: BurstHeart[] = Array.from({ length: isBirthdayMode() ? 18 : 7 }, () => ({
			id: nextId.current++,
			x: (Math.random() - 0.5) * 56,
			drift: (Math.random() - 0.5) * 90,
			rise: 130 + Math.random() * 50,
			size: 12 + Math.random() * 14,
			rotate: (Math.random() - 0.5) * 70,
			delay: Math.random() * 0.18,
			color: COLORS[Math.floor(Math.random() * COLORS.length)],
		}));
		setHearts((current) => [...current.slice(-28), ...fresh]);
		window.setTimeout(() => {
			setHearts((current) => current.filter((h) => !fresh.includes(h)));
		}, 2600);
	}, [reduceMotion, sendHeart]);

	return (
		<div className="relative inline-flex">
			<button
				className="group inline-flex items-center gap-2 rounded-full border border-primary/35 bg-card/70 px-4 py-2 text-xs font-medium tracking-wider text-foreground/80 shadow-sm backdrop-blur transition hover:border-primary/60 hover:text-foreground active:scale-95"
				onClick={burst}
				type="button"
			>
				<Heart className="size-4 text-rose transition group-hover:scale-125" fill="currentColor" />
				{rateLimited
					? "慢一点，心要溢出来了"
					: stats
						? `送一颗心 · 已收到 ${stats.total.toLocaleString("zh-CN")} 颗`
						: "点一下，送一颗心"}
			</button>
			<AnimatePresence>
				{hearts.map((heart) => (
					<motion.span
						animate={{
							opacity: [0, 1, 1, 0],
							y: -heart.rise,
							x: heart.x + heart.drift,
							rotate: heart.rotate,
							scale: [0.5, 1.1, 1],
						}}
						className="pointer-events-none absolute bottom-full left-1/2 z-10"
						exit={{ opacity: 0 }}
						initial={{ opacity: 0, y: 0, x: heart.x, scale: 0.5 }}
						key={heart.id}
						transition={{ duration: 2.2, delay: heart.delay, ease: "easeOut" }}
					>
						<Heart
							fill={heart.color}
							strokeWidth={0}
							style={{ width: heart.size, height: heart.size, color: heart.color }}
						/>
					</motion.span>
				))}
			</AnimatePresence>
		</div>
	);
}
