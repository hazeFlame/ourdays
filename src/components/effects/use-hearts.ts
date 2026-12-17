"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type HeartStats = {
	total: number;
	today: number;
	recent: number[];
};

const EVENT_NAME = "ourdays:hearts";

/**
 * Shared heart counter backed by /api/hearts. Every component using
 * this hook stays in sync through a window event, so sending a heart
 * in the hero instantly lights up the heart wall further down.
 */
export function useHearts(pollMs?: number) {
	const [stats, setStats] = useState<HeartStats | null>(null);
	const [rateLimited, setRateLimited] = useState(false);
	const pendingRef = useRef(0);

	const applyStats = useCallback((next: HeartStats, broadcast = true) => {
		setStats((current) => {
			// Never let a slow response rewind optimistic clicks.
			if (current && next.total < current.total) return current;
			return next;
		});
		if (broadcast) {
			window.dispatchEvent(new CustomEvent<HeartStats>(EVENT_NAME, { detail: next }));
		}
	}, []);

	useEffect(() => {
		let cancelled = false;
		const load = async () => {
			try {
				const response = await fetch("/api/hearts", { cache: "no-store" });
				if (!response.ok) return;
				const data = (await response.json()) as HeartStats;
				if (!cancelled) applyStats(data, false);
			} catch {
				// The counter simply stays hidden until the API answers.
			}
		};
		void load();
		const timer = pollMs ? window.setInterval(load, pollMs) : undefined;
		return () => {
			cancelled = true;
			if (timer) window.clearInterval(timer);
		};
	}, [applyStats, pollMs]);

	useEffect(() => {
		const onHearts = (event: Event) => {
			applyStats((event as CustomEvent<HeartStats>).detail, false);
		};
		window.addEventListener(EVENT_NAME, onHearts);
		return () => window.removeEventListener(EVENT_NAME, onHearts);
	}, [applyStats]);

	const sendHeart = useCallback(async () => {
		// Optimistic: the heart flies immediately, the server confirms after.
		setStats((current) =>
			current
				? { total: current.total + 1, today: current.today + 1, recent: [Date.now(), ...current.recent].slice(0, 12) }
				: current
		);
		pendingRef.current += 1;
		try {
			const response = await fetch("/api/hearts", { method: "POST" });
			const data = (await response.json().catch(() => null)) as
				| (HeartStats & { error?: string })
				| null;
			if (response.status === 429) {
				setRateLimited(true);
				window.setTimeout(() => setRateLimited(false), 4000);
			}
			if (data && typeof data.total === "number") {
				applyStats(data);
			}
		} catch {
			// Keep the optimistic heart; the next poll reconciles the count.
		} finally {
			pendingRef.current -= 1;
		}
	}, [applyStats]);

	return { stats, sendHeart, rateLimited };
}
