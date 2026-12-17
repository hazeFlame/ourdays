import Link from "next/link";
import { ArrowRight, CalendarDays, Heart, PenLine } from "lucide-react";

import { AnimatedNumber } from "@/components/effects/animated-number";
import { Reveal } from "@/components/effects/reveal";
import { HeartWall } from "@/components/home/heart-wall";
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

			<section className="memory-section">
				<div className="memory-shell grid gap-6 md:grid-cols-3">
					<Reveal>
						<div className="flex h-full flex-col justify-between rounded-md border border-border/60 bg-card p-6 shadow-none transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_18px_36px_-18px_rgba(217,108,130,0.35)]">
							<Heart className="animate-heartbeat size-5 stroke-[1.5] text-[#d96c82]" fill="currentColor" />
							<div className="mt-6">
								<p className="text-4xl font-light tracking-tight text-primary">
									<AnimatedNumber value={loveDays} />
								</p>
								<p className="mt-1.5 text-xs font-medium tracking-wider text-muted-foreground/80">已经一起走过的日子</p>
							</div>
						</div>
					</Reveal>
					<Reveal className="md:col-span-2" delay={0.12}>
						<NextAnniversary anniversaries={anniversaries} />
					</Reveal>
				</div>
			</section>

			<Starlight
				anniversaries={anniversaries}
				coupleNames={settings.coupleNames}
				loveDays={loveDays}
				photos={photos}
			/>

			<section className="memory-section bg-card/30 dark:bg-card/5">
				<div className="memory-shell space-y-10">
					<Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div className="space-y-1">
							<p className="memory-kicker">Photos</p>
							<h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
								最近被收藏的瞬间
							</h2>
						</div>
						<Link
							className={cn(buttonVariants({ variant: "outline" }), "w-fit rounded-md text-xs tracking-wider border-border/70 hover:bg-muted/40 font-medium")}
							href="/photos"
						>
							全部照片
							<ArrowRight className="size-4" />
						</Link>
					</Reveal>
					<PhotoGrid maxGroups={3} photos={photos} />
				</div>
			</section>

			<section className="memory-section">
				<div className="memory-shell">
					<Reveal>
						<HeartWall />
					</Reveal>
				</div>
			</section>

			<section className="memory-section">
				<div className="memory-shell grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
					<Reveal className="space-y-6">
						<div className="space-y-1">
							<p className="memory-kicker">Storyline</p>
							<h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">我们的故事线</h2>
						</div>
						<p className="text-sm leading-relaxed text-muted-foreground/90 max-w-md">
							不是所有大事都需要被全世界知道，但我们可以把它们按时间排好，等以后慢慢回看。
						</p>
						<Link className={cn(buttonVariants(), "w-fit rounded-md text-xs tracking-wider font-semibold")} href="/timeline">
							<CalendarDays className="size-4" />
							看完整时间线
						</Link>
					</Reveal>
					<TimelineList events={timeline} photos={photos} />
				</div>
			</section>

			<section className="memory-section bg-secondary/20 dark:bg-card/2">
				<div className="memory-shell grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
					<Reveal className="space-y-6">
						<div className="space-y-1">
							<p className="memory-kicker">Letters</p>
							<h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">留给彼此的话</h2>
						</div>
						<p className="text-sm leading-relaxed text-muted-foreground/90 max-w-md">
							公开的可以像花一样放在门口，私密的就放进后台，只给我们自己看。
						</p>
						<Link
							className={cn(buttonVariants({ variant: "outline" }), "w-fit rounded-md text-xs tracking-wider border-border/70 hover:bg-muted/40 font-medium")}
							href="/letters"
						>
							<PenLine className="size-4" />
							打开情书
						</Link>
					</Reveal>
					<div className="space-y-4">
						{letters.map((letter, index) => (
							<Reveal delay={index * 0.12} key={letter.id}>
								<LetterCard letter={letter} />
							</Reveal>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
