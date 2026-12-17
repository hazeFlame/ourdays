import Link from "next/link";
import { ArrowRight, HeartHandshake } from "lucide-react";

import { PageHero, pexelsImage } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const chapters = [
	{
		title: "初见",
		body: "有些人出现的时候，并不会带着很夸张的光，但后来你会发现，世界就是从那一天开始变得不一样。",
		imageId: 12154985,
		imageAlt: "夜樱与路灯",
		caption: "那天的风，好像都比平时慢一点。",
	},
	{
		title: "靠近",
		body: "我们慢慢把日常交给对方：一顿饭、一场电影、一段路，还有很多没有特意记住却舍不得忘掉的小事。",
		imageId: 5785090,
		imageAlt: "情侣在海边看日落",
		caption: "海会退潮，日子不会。",
	},
	{
		title: "成为我们",
		body: "喜欢不只是浪漫时刻，也是在普通日子里仍然选择彼此。这里会继续记录下去。",
		imageId: 30972912,
		imageAlt: "雪夜里亮着灯的小木屋",
		caption: "冬天再冷，也有一盏灯是为我们亮的。",
	},
];

export default function StoryPage() {
	return (
		<>
			<PageHero
				effect="petals"
				imageAlt="夜空下盛开的粉色樱花"
				imageId={2607992}
				kicker="Our Story"
				line="从相遇那天开始，普通的日子也开始发光。这一页，写给一路走到今天的我们。"
				title="我们的故事"
			>
				<Link
					className={cn(
						buttonVariants(),
						"w-fit rounded-full bg-white/15 text-xs font-semibold tracking-wider text-white ring-1 ring-white/40 backdrop-blur-md transition hover:bg-white/25",
					)}
					href="/timeline"
				>
					去看时间线
					<ArrowRight className="size-4" />
				</Link>
			</PageHero>

			<div className="border-b border-border/40 pb-16 sm:pb-24">
				<div className="memory-shell space-y-20 pt-6 sm:space-y-28">
					{chapters.map((chapter, index) => {
						const flipped = index % 2 === 1;
						return (
							<Reveal key={chapter.title}>
								<article className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
									{/* 章节配图：拍立得式相框，悬停时回正放大 */}
									<figure
										className={cn(
											"group relative mx-auto w-full max-w-md lg:max-w-none",
											flipped && "lg:order-2",
										)}
									>
										<div
											className={cn(
												"relative overflow-hidden rounded-2xl border border-white/50 bg-card p-2.5 shadow-[0_30px_60px_-24px_rgba(217,108,130,0.45)] transition duration-700 ease-out group-hover:rotate-0 group-hover:shadow-[0_36px_72px_-24px_rgba(217,108,130,0.6)]",
												flipped ? "rotate-[1.6deg]" : "-rotate-[1.6deg]",
											)}
										>
											<div className="relative aspect-[4/3] overflow-hidden rounded-xl">
												{/* eslint-disable-next-line @next/next/no-img-element */}
												<img
													alt={chapter.imageAlt}
													className="h-full w-full object-cover transition duration-[1400ms] ease-out group-hover:scale-110"
													loading="lazy"
													src={pexelsImage(chapter.imageId, 1200)}
												/>
												<span className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[130%]" />
											</div>
											<figcaption className="px-2 pt-3 pb-1.5 text-center text-xs tracking-wide text-muted-foreground">
												{chapter.caption}
											</figcaption>
										</div>
										<span className="animate-float-slow absolute -top-4 -right-3 grid size-11 place-items-center rounded-full bg-gradient-to-br from-[#d96c82] to-[#c5a880] text-white shadow-lg shadow-[#d96c82]/40">
											<HeartHandshake className="size-5" />
										</span>
									</figure>

									<div className={cn("space-y-5", flipped && "lg:order-1")}>
										<p className="text-shimmer text-6xl font-light tracking-tight sm:text-7xl">
											{String(index + 1).padStart(2, "0")}
										</p>
										<p className="memory-kicker">
											Chapter {String(index + 1).padStart(2, "0")}
										</p>
										<h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
											{chapter.title}
										</h2>
										<p className="max-w-md text-sm leading-loose text-muted-foreground sm:text-base">
											{chapter.body}
										</p>
										<div className="h-px w-24 bg-gradient-to-r from-[#d96c82] via-[#c5a880] to-transparent" />
									</div>
								</article>
							</Reveal>
						);
					})}

					{/* 天灯引言横幅 */}
					<Reveal>
						<figure className="group relative isolate overflow-hidden rounded-3xl">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								alt="夜空中升起的许多天灯"
								className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-[1600ms] ease-out group-hover:scale-105"
								loading="lazy"
								src={pexelsImage(625789, 1600)}
							/>
							<div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />
							<blockquote className="flex min-h-72 flex-col items-center justify-end px-6 py-12 text-center sm:min-h-80">
								<p className="max-w-2xl text-xl leading-relaxed font-light text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)] sm:text-3xl">
									愿我们把每一个平凡日子，
									<br />
									都过成值得纪念的那一天。
								</p>
								<p className="mt-4 text-[10px] tracking-[0.35em] text-white/60 uppercase">
									To be continued
								</p>
							</blockquote>
							<p className="absolute right-4 bottom-3 text-[10px] tracking-wider text-white/45">
								氛围照片来自 Pexels
							</p>
						</figure>
					</Reveal>
				</div>
			</div>
		</>
	);
}
