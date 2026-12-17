import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ChapterHeading } from "@/components/brand";
import { PageHero, pexelsImage } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const chapters = [
	{
		title: "初见",
		en: "First Sight",
		body: "有些人出现的时候，并不会带着很夸张的光，但后来你会发现，世界就是从那一天开始变得不一样。",
		imageId: 12154985,
		imageAlt: "夜樱与路灯",
		caption: "那天的风，好像都比平时慢一点。",
		sideNote: "风起时 · 故事开始",
	},
	{
		title: "靠近",
		en: "Drawing Near",
		body: "我们慢慢把日常交给对方：一顿饭、一场电影、一段路，还有很多没有特意记住却舍不得忘掉的小事。",
		imageId: 5785090,
		imageAlt: "情侣在海边看日落",
		caption: "海会退潮，日子不会。",
		sideNote: "日常里 · 慢慢靠近",
	},
	{
		title: "成为我们",
		en: "Becoming Us",
		body: "喜欢不只是浪漫时刻，也是在普通日子里仍然选择彼此。这里会继续记录下去。",
		imageId: 30972912,
		imageAlt: "雪夜里亮着灯的小木屋",
		caption: "冬天再冷，也有一盏灯是为我们亮的。",
		sideNote: "往后余生 · 彼此选择",
	},
];

export default function StoryPage() {
	return (
		<div className="overflow-x-clip">
			<PageHero
				chapter="01"
				effect="petals"
				imageAlt="夜空下盛开的粉色樱花"
				imageId={2607992}
				kicker="Our Story — The Feature"
				line="从相遇那天开始，普通的日子也开始发光。这一页，写给一路走到今天的我们。"
				title="我们的故事"
			>
				<Link
					className={cn(
						buttonVariants(),
						"w-fit rounded-none bg-white/15 text-xs font-semibold tracking-[0.25em] text-white uppercase ring-1 ring-white/40 backdrop-blur-md transition hover:bg-white/25",
					)}
					href="/timeline"
				>
					去看时间线
					<ArrowRight className="size-4" />
				</Link>
			</PageHero>

			{/* 特稿导语：超大宋体标题压住版面，右侧竖排小字与细线分栏 */}
			<section className="memory-shell pt-14 sm:pt-20">
				<Reveal>
					<ChapterHeading en="The Feature" index="01" zh="特稿 · 三个章节" />
				</Reveal>
				<Reveal delay={0.1}>
					<div className="relative mt-10 grid gap-10 lg:grid-cols-12 lg:gap-0">
						<h2 className="font-serif text-[clamp(2.9rem,8.5vw,7rem)] leading-[1.04] font-light tracking-wide lg:col-span-9">
							有些相遇，
							<br />
							会把<span className="text-rose">余生</span>都点亮。
						</h2>
						<div className="relative border-t-4 border-foreground pt-5 lg:col-span-3 lg:border-t-0 lg:border-l lg:border-border lg:pt-2 lg:pl-8">
							<p
								aria-hidden
								className="writing-vertical absolute top-2 -right-2 hidden font-serif text-sm text-muted-foreground/70 lg:block"
							>
								写给一路走到今天的我们
							</p>
							<p className="max-w-xs text-sm leading-loose text-muted-foreground lg:pr-10">
								这不是一篇需要读完的故事。它只有三个章节，和往后很长很长的续篇——每一页都留着空白，等日子自己来填。
							</p>
							<p className="mt-6 font-mono text-micro tracking-[0.35em] text-rose uppercase">
								Est. the day we met
							</p>
						</div>
					</div>
					<div aria-hidden className="mt-14 border-t-4 border-foreground" />
					<div aria-hidden className="mt-1 border-t border-foreground/60" />
				</Reveal>
			</section>

			{/* 三个章节：照片出血到视口边缘，拉引言与正文错位压图 */}
			<div className="space-y-28 pt-20 pb-28 sm:space-y-40 sm:pt-28">
				{chapters.map((chapter, index) => {
					const flipped = index % 2 === 1;
					const number = String(index + 1).padStart(2, "0");
					return (
						<article key={chapter.title}>
							<div className="memory-shell">
								<Reveal>
									<ChapterHeading en={chapter.en} index={number} zh={chapter.title} />
								</Reveal>
							</div>

							<div className="mt-8 grid items-start lg:mt-12 lg:grid-cols-12">
								{/* 出血大图：贴齐视口一侧边缘，无圆角无边框 */}
								<Reveal
									className={cn(
										"relative lg:col-span-7",
										flipped && "lg:order-2 lg:col-start-6",
									)}
								>
									<figure className="group relative overflow-hidden">
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											alt={chapter.imageAlt}
											className="aspect-[4/3] w-full object-cover transition duration-[1600ms] ease-out group-hover:scale-[1.04] sm:aspect-[16/10] lg:aspect-auto lg:h-[80vh]"
											loading="lazy"
											src={pexelsImage(chapter.imageId, 1600)}
										/>
										<span
											aria-hidden
											className={cn(
												"pointer-events-none absolute -bottom-8 font-serif text-[9rem] leading-none font-light text-white/85 drop-shadow-[0_4px_28px_rgba(0,0,0,0.45)] select-none sm:text-[13rem] lg:-bottom-12 lg:text-[16rem]",
												flipped ? "left-2 lg:left-6" : "right-2 lg:right-6",
											)}
										>
											{number}
										</span>
										<span
											aria-hidden
											className={cn(
												"writing-vertical absolute top-6 hidden font-serif text-sm text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] sm:block",
												flipped ? "right-6" : "left-6",
											)}
										>
											{chapter.sideNote}
										</span>
										<figcaption
											className={cn(
												"absolute top-5 font-mono text-micro tracking-[0.3em] text-white/80 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]",
												flipped ? "left-6" : "right-6",
											)}
										>
											Fig. {number} — {chapter.imageAlt}
										</figcaption>
									</figure>
								</Reveal>

								{/* 正文栏：拉引言负边距压到照片上，双栏正文首字下沉 */}
								<Reveal
									className={cn(
										"relative z-10 px-6 pt-10 sm:px-8 lg:col-span-5 lg:pt-28",
										flipped
											? "lg:order-1 lg:pr-4 lg:pl-[max(3rem,calc((100vw-72rem)/2+3rem))]"
											: "lg:pr-[max(3rem,calc((100vw-72rem)/2+3rem))] lg:pl-4",
									)}
									delay={0.12}
								>
									<blockquote
										className={cn(
											"border-t-4 border-rose bg-background/95 py-6 backdrop-blur-sm lg:py-8",
											flipped
												? "lg:-mr-32 lg:pr-10 lg:text-right"
												: "lg:-ml-32 lg:pl-10",
										)}
									>
										<p className="font-serif text-3xl leading-snug font-light tracking-wide sm:text-4xl xl:text-[2.75rem]">
											「{chapter.caption}」
										</p>
									</blockquote>

									<p className="mt-8 text-[15px] leading-[2.1] text-justify text-foreground/85 [column-gap:2.5rem] [column-rule:1px_solid_var(--border)] sm:columns-2">
										<span
											aria-hidden
											className="float-left pt-2 pr-3 font-serif text-7xl leading-[0.8] font-light text-rose"
										>
											{chapter.body.charAt(0)}
										</span>
										{chapter.body.slice(1)}
									</p>

									<div className="mt-10 flex items-baseline justify-between gap-4 border-t border-foreground/70 pt-3">
										<p className="font-mono text-micro tracking-[0.3em] text-muted-foreground uppercase">
											Chapter {number} / 03
										</p>
										<p aria-hidden className="font-hand text-base text-rose/85">
											{index === chapters.length - 1 ? "未完待续 ♡" : "翻页 →"}
										</p>
									</div>
								</Reveal>
							</div>
						</article>
					);
				})}
			</div>

			{/* 结尾跨页：天灯全幅出血，超大引言左下压图，竖排字收尾 */}
			<Reveal>
				<figure className="group relative isolate overflow-hidden">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						alt="夜空中升起的许多天灯"
						className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-[1800ms] ease-out group-hover:scale-105"
						loading="lazy"
						src={pexelsImage(625789, 2000)}
					/>
					<div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-black/25" />
					<p
						aria-hidden
						className="absolute top-8 left-6 font-mono text-4xl tracking-[0.2em] text-white/30 uppercase select-none sm:left-10 sm:text-6xl lg:text-7xl"
					>
						To be
						<br />
						continued
					</p>
					<p
						aria-hidden
						className="writing-vertical absolute top-10 right-6 hidden font-serif text-base text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] sm:right-10 sm:block"
					>
						愿岁岁年年 · 都有彼此
					</p>
					<blockquote className="flex min-h-[85vh] flex-col justify-end px-6 pb-16 sm:px-10 lg:px-16">
						<div aria-hidden className="mb-8 w-24 border-t-4 border-rose" />
						<p className="max-w-4xl font-serif text-4xl leading-snug font-light tracking-wide text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.55)] sm:text-6xl lg:text-7xl">
							愿我们把每一个
							<br />
							平凡日子，都过成
							<br />
							值得纪念的那一天。
						</p>
						<p className="mt-8 font-mono text-micro tracking-[0.4em] text-white/65 uppercase">
							Our story — continued daily
						</p>
					</blockquote>
					<p className="absolute right-4 bottom-3 text-micro tracking-wider text-white/45">
						氛围照片来自 Pexels
					</p>
				</figure>
			</Reveal>
		</div>
	);
}
