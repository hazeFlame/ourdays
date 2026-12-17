"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Fades content up into place the first time it scrolls into view.
 * Pass `delay` to stagger siblings.
 */
export function Reveal({
	children,
	className,
	delay = 0,
	y = 28,
}: {
	children: ReactNode;
	className?: string;
	delay?: number;
	y?: number;
}) {
	const reduceMotion = useReducedMotion();

	if (reduceMotion) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y, filter: "blur(6px)" }}
			transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
			viewport={{ once: true, margin: "-80px" }}
			whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
		>
			{children}
		</motion.div>
	);
}
