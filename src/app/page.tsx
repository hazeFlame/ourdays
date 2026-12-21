import Link from "next/link";
import { ArrowRight, CalendarDays, Heart, PenLine } from "lucide-react";

import { AnimatedNumber } from "@/components/effects/animated-number";
import { Reveal } from "@/components/effects/reveal";
import { HeartWall } from "@/components/home/heart-wall";
import { BirthdayMode } from "@/components/home/birthday-mode";
import { ChristmasMode } from "@/components/home/christmas-mode";
import { HomeHero } from "@/components/home/hero";
import { Starlight } from "@/components/home/starlight";
import { NextAnniversary } from "@/components/home/next-anniversary";
import { LetterCard } from "@/components/letters/letter-card";
import { PhotoGrid } from "@/components/photos/photo-grid";
import { TimelineList } from "@/components/timeline/timeline-list";
import {
	getAnniversaries,
	getLoveDays,
	getPublicLetters,
	getPublicPhotos,
	getPublicTimelineEvents,
	getSiteSettings,
} from "@/lib/content";
import { buttonVariants } from "@/components/ui/button";
import { ChapterHeading } from "@/components/brand";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Home() {
	const [settings, photos, letters, timeline, anniversaries] = await Promise.all([
		getSiteSettings(),
		getPublicPhotos(20),
		getPublicLetters(1),
		getPublicTimelineEvents(3),
		getAnniversaries(),
	]);
	const loveDays = getLoveDays(settings.loveStartDate);

	return (
		<div>
			<HomeHero loveDays={loveDays} settings={settings} />
			<BirthdayMode />
			<ChristmasMode />

			{/* ── 报纸数据条：粗线起头、细线分栏，无卡片 ── */}
			<section className="memory-shell py-14 sm:py-16">
				<Reveal>
					<div className="flex items-center justify-between gap-4 border-t-4 border-ink pt-3 text-micro font-medium tracking-[0.35em] uppercase dark:border-paper">
						<span>The Ledger · 数据栏</span>
						<span className="hidden text-muted-foreground sm:inline">Updated every day, with love</span>
						<span className="font-mono tracking-[0.2em]">No. {loveDays}</span>
					</div>
					<div className="grid divide-y divide-ink/15 border-b border-ink/30 dark:divide-paper/15 dark:border-paper/30 md:grid-cols-[1fr_1.6fr] md:divide-x md:divide-y-0">
						<div className="py-8 md:pr-10">
							<p className="flex items-baseline gap-3 text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
								<span className="font-mono text-rose-deep">01</span>
								已经一起走过的日子
								<Heart className="animate-heartbeat size-3.5 self-center text-rose-deep" fill="currentColor" />
							</p>
							<p className="mt-2 font-serif text-[clamp(4rem,9vw,6.5rem)] leading-[0.95] font-light tracking-tight">
								<AnimatedNumber value={loveDays} />
								<span className="ml-3 align-baseline font-sans text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
									Days
								</span>
							</p>
						</div>
						<div className="py-8 md:py-6 md:pl-10">
							<NextAnniversary anniversaries={anniversaries} />
						</div>
					</div>
				</Reveal>
			</section>

			<Starlight
				anniversaries={anniversaries}
				coupleNames={settings.coupleNames}
				loveDays={loveDays}
				photos={photos}
			/>

			{/* ── 01 PHOTOS ── */}
			<section className="memory-section bg-card/30 dark:bg-card/5">
				<div className="memory-shell">
					<Reveal>
						<ChapterHeading index="01" en="Photos" zh="最近被收藏的瞬间" />
						<div className="mt-6 flex justify-end">
							<Link
								className="group inline-flex items-center gap-2 border-b-2 border-ink pb-1 text-xs font-semibold tracking-[0.3em] uppercase transition-colors hover:border-rose-deep hover:text-rose-deep dark:border-paper"
								href="/photos"
							>
								全部照片
								<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
							</Link>
						</div>
					</Reveal>
					{/* 不对称缩进：照片墙整体右移，左侧留白 */}
					<div className="mt-12 lg:ml-16">
						<PhotoGrid maxGroups={3} photos={photos} />
					</div>
				</div>
			</section>

			<section className="memory-section">
				<div className="memory-shell">
					<Reveal className="lg:mr-16">
						<HeartWall />
					</Reveal>
				</div>
			</section>

			{/* ── 03 STORYLINE ── */}
			<section className="memory-section">
				<div className="memory-shell">
					<Reveal>
						<ChapterHeading index="03" en="Storyline" zh="我们的故事线" />
					</Reveal>
					<div className="mt-12 grid gap-10 lg:grid-cols-12">
						<Reveal className="space-y-6 lg:col-span-4 lg:col-start-2">
							<p className="drop-cap max-w-md font-serif text-base leading-loose text-foreground/85">
								不是所有大事都需要被全世界知道，但我们可以把它们按时间排好，等以后慢慢回看。
							</p>
							<Link
								className={cn(buttonVariants(), "w-fit rounded-none bg-ink px-6 text-xs font-semibold tracking-[0.3em] text-paper uppercase hover:bg-rose-deep dark:bg-paper dark:text-ink dark:hover:bg-rose-light")}
								href="/timeline"
							>
								<CalendarDays className="size-4" />
								看完整时间线
							</Link>
						</Reveal>
						<div className="lg:col-span-6 lg:col-start-7">
							<TimelineList events={timeline} photos={photos} />
						</div>
					</div>
				</div>
			</section>

			{/* ── 04 LETTERS ── */}
			<section className="memory-section bg-secondary/20 dark:bg-card/2">
				<div className="memory-shell">
					<Reveal>
						<ChapterHeading index="04" en="Letters" zh="留给彼此的话" />
					</Reveal>
					<div className="mt-12 grid gap-10 lg:grid-cols-12">
						<Reveal className="space-y-6 lg:col-span-4">
							<p className="drop-cap max-w-md font-serif text-base leading-loose text-foreground/85">
								公开的可以像花一样放在门口，私密的就放进后台，只给我们自己看。
							</p>
							<Link
								className={cn(buttonVariants({ variant: "outline" }), "w-fit rounded-none border-ink/70 px-6 text-xs font-semibold tracking-[0.3em] uppercase hover:bg-ink hover:text-paper dark:border-paper/60 dark:hover:bg-paper dark:hover:text-ink")}
								href="/letters"
							>
								<PenLine className="size-4" />
								打开情书
							</Link>
						</Reveal>
						<div className="space-y-4 lg:col-span-7 lg:col-start-6">
							{letters.map((letter, index) => (
								<Reveal delay={index * 0.12} key={letter.id}>
									<LetterCard letter={letter} />
								</Reveal>
							))}
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
