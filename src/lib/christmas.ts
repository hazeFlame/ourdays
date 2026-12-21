import { useSyncExternalStore } from "react";

/**
 * Christmas mode gate (client-only), mirroring the birthday gate.
 * Active on Dec 25 in Asia/Shanghai, or with ?christmas=preview.
 * Nothing Christmas-related is rendered before then, and it exits
 * automatically at midnight into Dec 26.
 */
export function isChristmasMode(now = new Date()): boolean {
	if (typeof window !== "undefined") {
		const params = new URLSearchParams(window.location.search);
		if (params.get("christmas") === "preview") return true;
	}
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "Asia/Shanghai",
		month: "numeric",
		day: "numeric",
	}).formatToParts(now);
	const month = Number(parts.find((p) => p.type === "month")?.value);
	const day = Number(parts.find((p) => p.type === "day")?.value);
	return month === 12 && day === 25;
}

const subscribe = () => () => {};
/** Hydration-safe Christmas flag: false on server, real value on client. */
export function useChristmasMode(): boolean {
	return useSyncExternalStore(subscribe, () => isChristmasMode(), () => false);
}
