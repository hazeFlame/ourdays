import { useSyncExternalStore } from "react";

/**
 * Birthday mode gate (client-only).
 * Active on Dec 19 in Asia/Shanghai, or with ?birthday=preview for a sneak peek.
 * Nothing birthday-related is rendered before then.
 */
export function isBirthdayMode(now = new Date()): boolean {
	if (typeof window !== "undefined") {
		const params = new URLSearchParams(window.location.search);
		if (params.get("birthday") === "preview") return true;
	}
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "Asia/Shanghai",
		month: "numeric",
		day: "numeric",
	}).formatToParts(now);
	const month = Number(parts.find((p) => p.type === "month")?.value);
	const day = Number(parts.find((p) => p.type === "day")?.value);
	return month === 12 && day === 19;
}

const subscribe = () => () => {};
/** Hydration-safe birthday flag: false on server, real value on client. */
export function useBirthdayMode(): boolean {
	return useSyncExternalStore(subscribe, () => isBirthdayMode(), () => false);
}
