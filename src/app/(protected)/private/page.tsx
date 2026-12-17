import { ChapterHeading, Kicker } from "@/components/brand";
import { PageHero } from "@/components/effects/page-hero";
import { LetterCard } from "@/components/letters/letter-card";
import { PhotoGrid } from "@/components/photos/photo-grid";
import { TimelineList } from "@/components/timeline/timeline-list";
import {
	getAllLetters,
	getLetterCommentsMap,
	getAllPhotos,
	getAllTimelineEvents,
} from "@/lib/content";

function EmptyNote({ en, zh }: { en: string; zh: string }) {
	return (
		<div className="border-y border-ink/60 py-10 dark:border-paper/40">
			<p className="font-mono text-micro uppercase tracking-[0.35em] text-rose">{en}</p>
			<p className="mt-3 font-serif text-3xl font-light tracking-wide text-muted-foreground sm:text-4xl">
				{zh}
			</p>
		</div>
	);
}

export default async function PrivatePage() {
	const [photos, letters, timeline] = await Promise.all([
		getAllPhotos(),
		getAllLetters(),
		getAllTimelineEvents(),
	]);

	const privatePhotos = photos.filter((photo) => photo.visibility === "private");
	const privateLetters = letters.filter((letter) => letter.visibility === "private");
	const privateTimeline = timeline.filter((event) => event.visibility === "private");
	const commentsByLetterId = await getLetterCommentsMap(
		privateLetters.map((letter) => letter.id)
	);

	const stats = [
		{ count: privatePhotos.length, en: "Photographs", zh: "私密照片" },
		{ count: privateLetters.length, en: "Letters", zh: "私密情书" },
		{ count: privateTimeline.length, en: "Moments", zh: "私密瞬间" },
	];

	return (
		<>
			<PageHero
				effect="both"
				imageAlt="雪夜里亮着灯的小木屋"
				imageId={30972912}
				kicker="Private"
				line="雪夜小木屋的窗里有灯，这里收藏着只属于我们的照片、情书和瞬间。"
				title="只属于我们的角落"
			/>
			<div className="memory-section">
				<div className="memory-shell">
					{/* ── Masthead: the private special issue ── */}
					<header className="relative">
						<p
							aria-hidden
							className="writing-vertical pointer-events-none absolute -right-2 top-2 hidden font-serif text-sm text-muted-foreground/70 xl:block"
						>
							雪夜小木屋 · 窗里有灯
						</p>
						<div className="flex flex-wrap items-baseline justify-between gap-3 border-t-4 border-ink pt-4 dark:border-paper">
							<Kicker>Special Issue — Private</Kicker>
							<p className="font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
								Est. for two <span className="text-rose">/</span> Not for sale
							</p>
						</div>
						<h2 className="mt-6 font-serif text-[clamp(3.5rem,11vw,8.5rem)] font-light leading-[0.95] tracking-wide">
							私密<span className="text-rose">特刊</span>
						</h2>
						<div className="mt-6 grid gap-6 border-y border-ink/70 py-6 dark:border-paper/40 lg:grid-cols-12 lg:items-end">
							<p className="font-serif text-lg font-light leading-relaxed text-muted-foreground lg:col-span-5 lg:text-xl">
								这一期不对外发行。照片、情书与瞬间，只印给两个人看——
								翻到哪一页，都是我们的事。
							</p>
							<dl className="grid grid-cols-3 lg:col-span-7">
								{stats.map((stat, i) => (
									<div
										className={
											i === 0
												? "pr-4"
												: "border-l border-ink/20 px-4 dark:border-paper/20 sm:px-6"
										}
										key={stat.en}
									>
										<dd className="font-serif text-5xl font-light leading-none tabular-nums sm:text-6xl lg:text-7xl">
											{String(stat.count).padStart(2, "0")}
										</dd>
										<dt className="mt-3 font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
											{stat.en} · {stat.zh}
										</dt>
									</div>
								))}
							</dl>
						</div>
					</header>

					{/* ── 01 Photographs, indented off the grid ── */}
					<section className="mt-20 sm:mt-28">
						<ChapterHeading en="Photographs" index="01" zh="私密照片" />
						<div className="relative mt-10 lg:pl-28">
							<p
								aria-hidden
								className="writing-vertical pointer-events-none absolute left-0 top-0 hidden font-serif text-sm text-muted-foreground/70 lg:block"
							>
								只给两个人看的相册
							</p>
							{privatePhotos.length > 0 ? (
								<PhotoGrid photos={privatePhotos} />
							) : (
								<EmptyNote en="No photographs yet" zh="还没有私密照片。" />
							)}
						</div>
					</section>

					{/* ── 02 Letters × 03 Moments, asymmetric columns ── */}
					<div className="mt-20 grid gap-16 sm:mt-28 lg:grid-cols-12 lg:gap-10">
						<section className="lg:col-span-7">
							<ChapterHeading en="Letters" index="02" zh="私密情书" />
							<div className="mt-10 space-y-14">
								{privateLetters.length > 0 ? (
									privateLetters.map((letter, i) => (
										<article key={letter.id}>
											<div className="mb-4 flex items-baseline gap-4">
												<span className="font-mono text-caption tracking-[0.3em] text-rose">
													No.{String(i + 1).padStart(2, "0")}
												</span>
												<span aria-hidden className="h-px flex-1 bg-ink/25 dark:bg-paper/25" />
												<span className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
													Sealed with love
												</span>
											</div>
											<LetterCard
												comments={commentsByLetterId.get(letter.id) ?? []}
												letter={letter}
											/>
										</article>
									))
								) : (
									<EmptyNote en="No letters yet" zh="还没有私密情书。" />
								)}
							</div>
						</section>

						<section className="lg:col-span-4 lg:col-start-9 lg:mt-40">
							<ChapterHeading en="Moments" index="03" zh="私密时间线" />
							<div className="mt-10">
								{privateTimeline.length > 0 ? (
									<TimelineList events={privateTimeline} photos={photos} />
								) : (
									<EmptyNote en="No moments yet" zh="还没有私密时间线。" />
								)}
							</div>
							<p className="mt-12 border-t border-ink/25 pt-4 font-serif text-sm font-light leading-relaxed text-muted-foreground dark:border-paper/25">
								—— 本期完。下一期，等我们再一起经历些什么。
							</p>
						</section>
					</div>
				</div>
			</div>
		</>
	);
}
