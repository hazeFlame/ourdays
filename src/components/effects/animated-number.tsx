"use client";

/**
 * Renders the final value immediately (SSR + first paint), so key numbers
 * never flash 0 or a wrong intermediate count on slow networks.
 */
export function AnimatedNumber({
	value,
	className,
}: {
	value: number;
	duration?: number;
	className?: string;
}) {
	return (
		<span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
			{value.toLocaleString("zh-CN")}
		</span>
	);
}
