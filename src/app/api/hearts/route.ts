import { jsonError, jsonOk } from "@/lib/api/http";
import { getHeartStats, hashIp, recordHeart } from "@/lib/hearts";

export const dynamic = "force-dynamic";

/**
 * Public heart counter. Anyone passing by may send a heart;
 * only a hash of their IP is stored, for gentle rate limiting.
 */
export async function GET() {
	try {
		return jsonOk(await getHeartStats());
	} catch (error) {
		console.error("Failed to fetch hearts:", error);
		return jsonError("获取爱心失败", 500);
	}
}

export async function POST(request: Request) {
	const ip =
		request.headers.get("cf-connecting-ip") ??
		request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
		"unknown";

	try {
		const result = await recordHeart(await hashIp(ip));
		if (!result.ok) {
			return Response.json(
				{ error: "慢一点，心要溢出来了", ...result.stats },
				{ status: 429 }
			);
		}
		return jsonOk(result.stats, { status: 201 });
	} catch (error) {
		console.error("Failed to record heart:", error);
		return jsonError("送心失败", 500);
	}
}
