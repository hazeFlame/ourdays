"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

import { HeartBurst } from "@/components/effects/heart-burst";
import { useHearts } from "@/components/effects/use-hearts";

/**
 * The heart wall: every heart a passer-by sends is stored in the
 * database and lights up one small heart inside this big one.
 * The wall polls quietly, so new blessings appear on their own.
 */

const COLS = 25;
const ROWS = 22;

function heartPoints() {
	const points: { x: number; y: number }[] = [];
	for (let row = 0; row < ROWS; row++) {
		for (let col = 0; col < COLS; col++) {
			// Implicit heart curve: (x² + y² − 1)³ − x²y³ ≤ 0
			const x = (col / (COLS - 1)) * 2.6 - 1.3;
			const y = 1.25 - (row / (ROWS - 1)) * 2.5;
			const value = Math.pow(x * x + y * y - 1, 3) - x * x * Math.pow(y, 3);
			if (value <= 0.02) points.push({ x: col, y: row });
		}
	}
	return points;
}

function relativeTime(timestamp: number) {
	const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
	if (seconds < 60) return "刚刚";
	const minutes = Math.floor(seconds / 60);
	if (minutes < 60) return `${minutes} 分钟前`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours} 小时前`;
	return `${Math.floor(hours / 24)} 天前`;
}

const MILESTONES = [100, 520, 1000, 1314, 5200, 10000];

export function HeartWall() {
	const { stats } = useHearts(30_000);
	const points = useMemo(() => heartPoints(), []);
	const total = stats?.total ?? 0;
	// Light hearts from the centre outward as the count grows;
	// once the wall is full it starts over in gold.
	const cycles = Math.floor(total / points.length);
	const litCount = total % points.length === 0 && total > 0 ? points.length : total % points.length;
	const sorted = useMemo(
		() =>
			[...points].sort((a, b) => {
				const da = Math.hypot(a.x - COLS / 2, a.y - ROWS / 2.4);
				const db = Math.hypot(b.x - COLS / 2, b.y - ROWS / 2.4);
				return da - db;
			}),
		[points]
	);
	const pointKeys = useMemo(
		() => new Set(points.map((point) => `${point.x}-${point.y}`)),
		[points]
	);
	const litKeys = useMemo(
		() => new Set(sorted.slice(0, litCount).map((point) => `${point.x}-${point.y}`)),
		[sorted, litCount]
	);
	const nextMilestone = MILESTONES.find((milestone) => milestone > total);

	return (
		<div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
			<div className="relative mx-auto w-full max-w-md">
				<div className="absolute inset-0 -z-10 scale-90 rounded-full bg-rose-300/25 blur-3xl dark:bg-rose-500/15" />
				<div
					aria-label={`爱心墙，已收到 ${total} 颗心`}
					className="grid gap-[3px]"
					role="img"
					style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
				>
					{Array.from({ length: ROWS * COLS }, (_, index) => {
						const x = index % COLS;
						const y = Math.floor(index / COLS);
						const inHeart = pointKeys.has(`${x}-${y}`);
						if (!inHeart) return <span key={index} />;
						const lit = litKeys.has(`${x}-${y}`);
						return (
							<motion.span
								animate={
									lit
										? { scale: [1, 1.45, 1], opacity: 1 }
										: { scale: 1, opacity: 0.32 }
								}
								className="grid place-items-center"
								key={index}
								transition={{ duration: 0.7, ease: "easeOut" }}
							>
								<Heart
									className={
										lit
											? cycles > 0
												? "size-full text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.8)]"
												: "size-full text-rose-500 drop-shadow-[0_0_5px_rgba(244,63,94,0.75)]"
											: "size-full text-rose-300 dark:text-rose-200/60"
									}
									fill="currentColor"
									strokeWidth={0}
								/>
							</motion.span>
						);
					})}
				</div>
			</div>

			<div className="space-y-6">
				<div className="space-y-1">
					<p className="memory-kicker">Heart Wall</p>
					<h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
						路过的人，也可以送一颗心
					</h2>
				</div>
				<p className="max-w-md text-sm leading-relaxed text-muted-foreground/90">
					每一颗心都会被认真存进数据库，点亮墙上的一小格。
					等它被填满，就会变成金色的，然后重新开始——就像我们的日子，
					一轮又一轮，越来越亮。
				</p>

				<div className="flex flex-wrap gap-8">
					<div>
						<p className="text-4xl font-light tabular-nums tracking-tight text-primary">
							{total.toLocaleString("zh-CN")}
						</p>
						<p className="mt-1 text-xs tracking-wider text-muted-foreground/80">已经收到的心</p>
					</div>
					<div>
						<p className="text-4xl font-light tabular-nums tracking-tight text-rose-500">
							{(stats?.today ?? 0).toLocaleString("zh-CN")}
						</p>
						<p className="mt-1 text-xs tracking-wider text-muted-foreground/80">今天收到的心</p>
					</div>
					{nextMilestone ? (
						<div>
							<p className="text-4xl font-light tabular-nums tracking-tight text-foreground/80">
								{(nextMilestone - total).toLocaleString("zh-CN")}
							</p>
							<p className="mt-1 text-xs tracking-wider text-muted-foreground/80">
								距离 {nextMilestone.toLocaleString("zh-CN")} 颗还差
							</p>
						</div>
					) : null}
				</div>

				<HeartBurst />

				{stats && stats.recent.length > 0 ? (
					<p className="text-xs leading-relaxed text-muted-foreground/70">
						最近的心：
						{stats.recent.slice(0, 5).map((timestamp, index) => (
							<span key={`${timestamp}-${index}`}>
								{index > 0 ? "、" : ""}
								{relativeTime(timestamp)}
							</span>
						))}
						，都有人路过并祝福了你们。
					</p>
				) : (
					<p className="text-xs text-muted-foreground/70">
						还没有人送心——第一颗，就由你来吧。
					</p>
				)}
			</div>
		</div>
	);
}
