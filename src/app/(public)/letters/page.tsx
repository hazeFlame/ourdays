import { PageHero } from "@/components/effects/page-hero";
import { LettersFeed } from "@/components/letters/letters-feed";
import { getPublicLettersPage } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function LettersPage() {
	// First page is rendered on the server (letters + comments in one go);
	// turning pages afterwards costs a single /api/letters request.
	const initialPage = await getPublicLettersPage(1, 6);

	return (
		<>
			<PageHero
				effect="both"
				imageAlt="夜空下升起的天灯"
				imageId={625789}
				kicker="Letters"
				line="写给彼此的话，一封一封存放在这里。路过的人，也可以留下一句祝福。"
				title="留言 / 情书"
			>
				<p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-[11px] tracking-wide text-white backdrop-blur">
					已收藏 {initialPage.total} 封
				</p>
			</PageHero>
			<div className="memory-section">
				<div className="memory-shell max-w-3xl">
					<LettersFeed initialPage={initialPage} />
				</div>
			</div>
		</>
	);
}
