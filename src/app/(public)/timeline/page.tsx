import { ChapterHeading } from "@/components/brand";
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
		<div className="overflow-x-clip">
			<PageHero
				chapter="03"
				effect="stars"
				imageAlt="蓝色银河下的山峦"
				imageId={9202295}
				kicker="Timeline — The Chronicle"
				line="我们一起走过的路，看过的风景，做过的梦。所有美好的瞬间，都在这里被记录。"
				title="时间线"
			>
				<p className="inline-flex items-center gap-2 border border-white/40 bg-white/12 px-4 py-1.5 font-mono text-xs tracking-[0.25em] text-white/90 uppercase backdrop-blur-md">
					已经收藏了 {events.length} 个瞬间
				</p>
			</PageHero>

			{/* 报纸刊头：粗细线、刊号行、超大头条与双栏导语 */}
			<section className="memory-shell pt-14 sm:pt-20">
				<Reveal>
					<ChapterHeading en="The Chronicle" index="03" zh="年表 · 我们的日子" />
				</Reveal>
				<Reveal delay={0.1}>
					<div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-y border-foreground/60 py-2.5 font-mono text-micro tracking-[0.3em] text-muted-foreground uppercase">
						<span>Vol. Us — Daily Edition</span>
						<span className="hidden sm:inline">记录者 · 我们两个人</span>
						<span>
							{events.length} 个瞬间 / {photos.length} 张照片
						</span>
					</div>
					<div className="relative mt-8 grid gap-8 lg:grid-cols-12">
						<h2 className="font-serif text-[clamp(2.9rem,8vw,6.5rem)] leading-[1.05] font-light tracking-wide lg:col-span-8">
							把日子，
							<br />
							过成<span className="text-rose">头版</span>。
						</h2>
						<div className="relative lg:col-span-4 lg:pt-4">
							<p
								aria-hidden
								className="writing-vertical absolute top-4 -right-2 hidden font-serif text-sm text-muted-foreground/70 lg:block"
							>
								岁月有痕 · 日日是好日
							</p>
							<p className="max-w-sm text-sm leading-loose text-muted-foreground lg:pr-10">
								不是所有大事都需要被全世界知道。但我们可以把它们按时间排好，像一份只发行给两个人的报纸——等以后慢慢回看，每一条都是头条。
							</p>
							<p aria-hidden className="mt-5 -rotate-1 font-hand text-base text-rose/85">
								从最新的一天往回翻 ↘
							</p>
						</div>
					</div>
				</Reveal>
			</section>

			<section className="memory-shell pt-6 pb-24 sm:pb-32">
				<Reveal>
					<TimelineList events={events} photos={photos} />
				</Reveal>
			</section>
		</div>
	);
}
