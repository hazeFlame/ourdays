import { PageHero } from "@/components/effects/page-hero";
import { CountBadge } from "@/components/brand";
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
				chapter="05"
				effect="both"
				imageAlt="夜空下升起的天灯"
				imageId={625789}
				kicker="Letters"
				line="写给彼此的话，一封一封存放在这里。路过的人，也可以留下一句祝福。"
				title="留言 / 情书"
			>
				<CountBadge className="border-white/30 bg-white/10 text-white">已收藏 {initialPage.total} 封</CountBadge>
			</PageHero>
			<div className="memory-section">
				<div className="memory-shell max-w-3xl">
					<p aria-hidden className="mb-8 -rotate-1 font-hand text-base text-rose/80">慢慢读，都是写给你的 ↘</p>
					<LettersFeed initialPage={initialPage} />
				</div>
			</div>
		</>
	);
}
