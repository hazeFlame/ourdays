import { PageHero } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { TimelineList } from "@/components/timeline/timeline-list";
import { getPublicTimelineEvents, getPublicPhotos } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
	const [events, photos] = await Promise.all([
		getPublicTimelineEvents(),
		getPublicPhotos(100),
	]);

	return (
		<>
			<PageHero
				chapter="03"
				effect="stars"
				imageAlt="蓝色银河下的山峦"
				imageId={9202295}
				kicker="Timeline"
				line="我们一起走过的路，看过的风景，做过的梦。所有美好的瞬间，都在这里被记录。"
				title="时间线"
			>
				<p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-xs tracking-wider text-white/90 ring-1 ring-white/30 backdrop-blur-md">
					已经收藏了 {events.length} 个瞬间
				</p>
			</PageHero>

			<div className="border-b border-border/40 pb-16 sm:pb-24">
				<div className="memory-shell pt-8">
					<Reveal>
						<TimelineList events={events} photos={photos} />
					</Reveal>
				</div>
			</div>
		</>
	);
}
