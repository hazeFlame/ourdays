import { jsonError, jsonOk } from "@/lib/api/http";
import { getPublicLettersPage } from "@/lib/content";

export const dynamic = "force-dynamic";

function clampInt(value: string | null, fallback: number, min: number, max: number) {
	const parsed = Number.parseInt(value ?? "", 10);
	if (Number.isNaN(parsed)) {
		return fallback;
	}
	return Math.min(max, Math.max(min, parsed));
}

/**
 * Paginated public letters with their comments attached.
 * One request per page: GET /api/letters?page=1&pageSize=6
 */
export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const page = clampInt(searchParams.get("page"), 1, 1, Number.MAX_SAFE_INTEGER);
	const pageSize = clampInt(searchParams.get("pageSize"), 6, 1, 50);

	try {
		return jsonOk(await getPublicLettersPage(page, pageSize));
	} catch (error) {
		console.error("Failed to fetch letters page:", error);
		return jsonError("获取情书失败", 500);
	}
}
