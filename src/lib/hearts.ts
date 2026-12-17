import { count, desc, eq, gte, and } from "drizzle-orm";
import { sql } from "drizzle-orm";

import { getDb } from "@/db/client";
import { heartClicks } from "@/db/schema";

export type HeartStats = {
	total: number;
	today: number;
	/** Epoch milliseconds of the most recent hearts, newest first. */
	recent: number[];
};

/** Max hearts one visitor may send per minute, to keep scripts honest. */
const RATE_LIMIT_PER_MINUTE = 30;

let ensurePromise: Promise<void> | null = null;

/**
 * The production database is deployed automatically from git, but D1
 * migrations are not guaranteed to run with it. Creating the table
 * lazily (it is also in drizzle/0004_heart_clicks.sql) means the
 * feature works either way.
 */
function ensureHeartTable() {
	if (!ensurePromise) {
		ensurePromise = (async () => {
			const db = getDb();
			await db.run(sql`
				CREATE TABLE IF NOT EXISTS heart_clicks (
					id text PRIMARY KEY NOT NULL,
					ip_hash text NOT NULL,
					created_at integer NOT NULL
				)
			`);
			await db.run(sql`
				CREATE INDEX IF NOT EXISTS heart_clicks_created_at_idx
				ON heart_clicks (created_at)
			`);
			await db.run(sql`
				CREATE INDEX IF NOT EXISTS heart_clicks_ip_created_idx
				ON heart_clicks (ip_hash, created_at)
			`);
		})().catch((error) => {
			ensurePromise = null;
			throw error;
		});
	}
	return ensurePromise;
}

/** Start of today in Asia/Shanghai (UTC+8, no daylight saving). */
function startOfTodayShanghai(now = new Date()) {
	const offsetMs = 8 * 60 * 60 * 1000;
	const shifted = new Date(now.getTime() + offsetMs);
	shifted.setUTCHours(0, 0, 0, 0);
	return new Date(shifted.getTime() - offsetMs);
}

export async function getHeartStats(): Promise<HeartStats> {
	await ensureHeartTable();
	const db = getDb();
	const todayStart = startOfTodayShanghai();

	const [totalRows, todayRows, recentRows] = await Promise.all([
		db.select({ value: count() }).from(heartClicks),
		db
			.select({ value: count() })
			.from(heartClicks)
			.where(gte(heartClicks.createdAt, todayStart)),
		db
			.select({ createdAt: heartClicks.createdAt })
			.from(heartClicks)
			.orderBy(desc(heartClicks.createdAt))
			.limit(12),
	]);

	return {
		total: totalRows[0]?.value ?? 0,
		today: todayRows[0]?.value ?? 0,
		recent: recentRows.map((row) => row.createdAt.getTime()),
	};
}

export async function hashIp(ip: string) {
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(`ourdays-heart:${ip}`)
	);
	return Array.from(new Uint8Array(digest))
		.map((byte) => byte.toString(16).padStart(2, "0"))
		.join("");
}

export type RecordHeartResult =
	| { ok: true; stats: HeartStats }
	| { ok: false; reason: "rate_limited"; stats: HeartStats };

export async function recordHeart(ipHash: string): Promise<RecordHeartResult> {
	await ensureHeartTable();
	const db = getDb();
	const minuteAgo = new Date(Date.now() - 60_000);

	const recentFromIp = await db
		.select({ value: count() })
		.from(heartClicks)
		.where(
			and(eq(heartClicks.ipHash, ipHash), gte(heartClicks.createdAt, minuteAgo))
		);

	if ((recentFromIp[0]?.value ?? 0) >= RATE_LIMIT_PER_MINUTE) {
		return { ok: false, reason: "rate_limited", stats: await getHeartStats() };
	}

	await db.insert(heartClicks).values({
		id: crypto.randomUUID(),
		ipHash,
		createdAt: new Date(),
	});

	return { ok: true, stats: await getHeartStats() };
}
