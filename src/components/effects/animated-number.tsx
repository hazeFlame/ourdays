"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

/** Counts up to `value` with an ease-out curve when it scrolls into view. */
export function AnimatedNumber({
	value,
	duration = 1.8,
	className,
}: {
	value: number;
	duration?: number;
	className?: string;
}) {
	const ref = useRef<HTMLSpanElement>(null);
	const inView = useInView(ref, { once: true, margin: "0px", amount: 0.1 });
	const reduceMotion = useReducedMotion();
	const [display, setDisplay] = useState(reduceMotion ? value : 0);

	// 兜底：入场检测若漏触发（元素已在视口内等情况），到时直接落到终值，绝不停在 0。
	useEffect(() => {
		if (reduceMotion) return;
		const timer = setTimeout(() => setDisplay(value), duration * 1000 + 800);
		return () => clearTimeout(timer);
	}, [value, duration, reduceMotion]);

	useEffect(() => {
		if (!inView || reduceMotion) return;
		const controls = animate(0, value, {
			duration,
			ease: [0.16, 1, 0.3, 1],
			onUpdate: (latest) => setDisplay(Math.round(latest)),
		});
		return () => controls.stop();
	}, [inView, value, duration, reduceMotion]);

	return (
		<span className={className} ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
			{(reduceMotion ? value : display).toLocaleString("zh-CN")}
		</span>
	);
}
