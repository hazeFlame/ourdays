import { ArrowDownRight, Sparkles } from "lucide-react";

import { ChapterHeading } from "@/components/brand";
import { AnimatedNumber } from "@/components/effects/animated-number";
import { PageHero, pexelsImage } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { getAnniversaries, getNextAnniversary } from "@/lib/content";
import {
	formatAnniversaryDisplayDate,
	formatDisplayDate,
	formatDisplayDateTime,
	getAnniversaryTypeLabel,
	getNextAnniversaryDate,
	parseAnniversaryMonthDay,
} from "@/lib/date";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysUntil(nextDate: Date | null, now: Date): number | null {
	if (!nextDate) return null;
	return Math.max(0, Math.ceil((nextDate.getTime() - now.getTime()) / DAY_MS));
}

/** 以一年为周期看距离进度；一次性且已过去的日子视为满格珍藏。 */
function progressOf(daysLeft: number | null): number {
	if (daysLeft === null) return 1;
	return Math.min(1, Math.max(0.04, 1 - daysLeft / 365));
}

/** 细线进度：一条发丝线，玫瑰色走过的部分。 */
function HairlineProgress({
	daysLeft,
	className,
	trackClassName,
}: {
	daysLeft: number | null;
	className?: string;
	trackClassName?: string;
}) {
	return (
		<div
			aria-hidden
			className={cn("h-px w-full bg-border", trackClassName, className)}
		>
			<div
				className="h-px bg-rose transition-[width] duration-1000 ease-out"
				style={{ width: `${progressOf(daysLeft) * 100}%` }}
			/>
		</div>
	);
}

function weekdayLabel(date: Date): string {
	return new Intl.DateTimeFormat("zh-CN", {
		timeZone: "Asia/Shanghai",
		weekday: "long",
	}).format(date);
}

export default async function AnniversariesPage() {
	const anniversaries = await getAnniversaries();
	const now = new Date();

	const next = getNextAnniversary(anniversaries, now);
	const nextDays = daysUntil(next?.nextDate ?? null, now);
	const primary = anniversaries.find((item) => item.isPrimary);
	// 封面故事：主纪念日整行出血；没有主纪念日时用下一个日子顶上。
	const cover = primary ?? next?.item ?? anniversaries[0] ?? null;
	const coverNextDate = cover
		? getNextAnniversaryDate(cover.date, cover.type, now)
		: null;
	const coverDays = daysUntil(coverNextDate, now);

	return (
		<>
			<PageHero
				chapter="04"
				effect="stars"
				imageAlt="夜空中升起的许多天灯"
				imageId={625789}
				kicker="Anniversaries"
				line="不怕忘记，也不随便对待。重要的日子会在这里等着我们一起靠近。"
				title="纪念日"
			/>

			{/* —— 报头：特刊刊头 + 出版信息栏 —— */}
			<div className="memory-shell pt-10 sm:pt-14">
				<div className="border-t-[3px] border-foreground pt-1.5 dark:border-paper/70">
					<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-foreground/70 pt-3 dark:border-paper/40">
						<p className="font-serif text-sm tracking-[0.35em]">
							纪念日特刊
							<span className="ml-3 font-sans text-micro tracking-[0.3em] text-muted-foreground uppercase">
								Special Issue
							</span>
						</p>
						<p className="text-micro tracking-[0.25em] text-muted-foreground">
							{formatDisplayDate(now)} · {weekdayLabel(now)} 出版
						</p>
						<p className="text-micro tracking-[0.25em] text-muted-foreground">
							本期收录{" "}
							<span className="font-serif text-base text-rose">
								{anniversaries.length}
							</span>{" "}
							个日子
						</p>
					</div>
				</div>

				<ChapterHeading
					className="mt-10 sm:mt-14"
					en="Countdown"
					index="04"
					zh="倒计时特刊"
				/>

				{/* —— 头条速报：下一个纪念日 —— */}
				{next ? (
					<Reveal>
						<div className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-y border-border py-4">
							<span className="bg-rose px-2 py-0.5 text-micro font-semibold tracking-[0.3em] text-white">
								头条
							</span>
							<p className="font-serif text-lg sm:text-xl">
								下一个纪念日是「{next.item.title}」
							</p>
							<p className="text-caption tracking-[0.2em] text-muted-foreground">
								{formatDisplayDate(next.nextDate)} ·{" "}
								{weekdayLabel(next.nextDate)}
							</p>
							<p className="ml-auto flex items-baseline gap-2">
								<span className="text-micro tracking-[0.3em] text-muted-foreground">
									还有
								</span>
								<AnimatedNumber
									className="font-serif text-4xl leading-none text-rose sm:text-5xl"
									value={nextDays ?? 0}
								/>
								<span className="text-micro tracking-[0.3em] text-muted-foreground">
									天
								</span>
							</p>
						</div>
					</Reveal>
				) : null}
			</div>

			{/* —— 封面故事：主纪念日整行出血大图压字 —— */}
			{cover ? (
				<Reveal className="mt-10 sm:mt-14">
					<section className="relative isolate overflow-hidden">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							alt="雪夜里亮着灯的小木屋"
							className="animate-ken-burns absolute inset-0 -z-10 h-full w-full object-cover"
							loading="lazy"
							src={pexelsImage(30972912, 1920)}
						/>
						<div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
						<div className="memory-shell flex min-h-[78svh] flex-col py-10 sm:py-14">
							<div className="flex items-start justify-between gap-6 text-white">
								<p className="text-micro tracking-[0.4em] uppercase">
									Cover Story · 封面故事
								</p>
								<p
									aria-hidden
									className="writing-vertical hidden font-serif text-sm text-white/70 sm:block"
								>
									日子一天天走，我们一天天靠近
								</p>
							</div>

							<div className="mt-auto grid items-end gap-10 text-white lg:grid-cols-[1.2fr_0.8fr]">
								<div>
									<p className="flex items-center gap-3 text-micro tracking-[0.4em] text-white/70 uppercase">
										<span className="h-px w-10 bg-rose" aria-hidden />
										{cover.isPrimary ? "主纪念日" : "下一个纪念日"} ·{" "}
										{getAnniversaryTypeLabel(cover.type)}
									</p>
									<h2 className="mt-5 font-serif text-5xl leading-[1.08] font-medium tracking-wide text-balance sm:text-7xl lg:text-8xl">
										{cover.title}
									</h2>
									<p className="mt-5 font-serif text-lg text-white/85 sm:text-xl">
										{formatAnniversaryDisplayDate(cover.date, cover.type)}
										{coverNextDate
											? ` —— 下一次是 ${formatDisplayDate(coverNextDate)}，${weekdayLabel(coverNextDate)}`
											: " —— 已珍藏在回忆里"}
									</p>
									{cover.description ? (
										<p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
											{cover.description}
										</p>
									) : null}
								</div>

								<div className="lg:justify-self-end lg:text-right">
									{coverDays === null ? (
										<p className="font-serif text-6xl font-light tracking-[0.2em] sm:text-7xl">
											珍藏
										</p>
									) : coverDays === 0 ? (
										<p className="flex items-center gap-3 font-serif text-6xl font-light tracking-wide sm:text-7xl lg:justify-end">
											<Sparkles className="animate-heartbeat size-10 text-rose-light" />
											就是今天
										</p>
									) : (
										<p className="flex items-start gap-3 lg:justify-end">
											<AnimatedNumber
												className="font-serif text-[7.5rem] leading-[0.85] font-light tracking-tight sm:text-[10rem] lg:text-[12rem]"
												value={coverDays}
											/>
											<span className="writing-vertical mt-3 font-serif text-lg tracking-[0.5em] text-white/85">
												天后见
											</span>
										</p>
									)}
									<HairlineProgress
										className="mt-6 lg:ml-auto lg:w-64"
										daysLeft={coverDays}
										trackClassName="bg-white/25"
									/>
									<p className="mt-3 text-micro tracking-[0.3em] text-white/60 uppercase">
										{coverDays === null
											? "Kept in memory"
											: `今年的路已走过 ${Math.round(progressOf(coverDays) * 100)}%`}
									</p>
								</div>
							</div>
						</div>
						<p className="absolute right-4 bottom-3 text-micro tracking-wider text-white/45">
							氛围照片来自 Pexels
						</p>
					</section>
				</Reveal>
			) : null}

			<div className="relative border-b border-border/40 pb-20 sm:pb-28">
				<p
					aria-hidden
					className="writing-vertical absolute top-24 right-5 hidden font-serif text-sm text-muted-foreground/60 xl:block"
				>
					不怕忘记，也不随便对待
				</p>
				<div className="memory-shell">
					{/* —— 拉页引言：错位大字 —— */}
					<Reveal>
						<blockquote className="mt-16 max-w-2xl sm:mt-24 lg:ml-[14%]">
							<span
								aria-hidden
								className="font-serif text-7xl leading-none text-rose"
							>
								“
							</span>
							<p className="-mt-6 font-serif text-3xl leading-snug font-light text-balance sm:text-4xl">
								日子一天天走，
								<br />
								我们一天天靠近下一个值得庆祝的理由。
							</p>
							<footer className="mt-5 flex items-center gap-3 text-micro tracking-[0.35em] text-muted-foreground uppercase">
								<span className="h-px w-10 bg-foreground/50" aria-hidden />
								Every day counts
							</footer>
						</blockquote>
					</Reveal>

					{/* —— 日历索引：细线表格化条目 —— */}
					<div className="mt-16 sm:mt-24">
						<div className="flex items-baseline justify-between gap-4">
							<h2 className="font-serif text-2xl font-medium tracking-wide sm:text-3xl">
								日子索引
							</h2>
							<p className="text-micro tracking-[0.35em] text-muted-foreground uppercase">
								Index of Days
							</p>
						</div>

						<div className="mt-6 border-t-[3px] border-foreground dark:border-paper/70">
							<div className="hidden items-baseline gap-6 border-b border-foreground/60 py-2.5 text-micro tracking-[0.3em] text-muted-foreground uppercase md:flex dark:border-paper/40">
								<span className="w-14 shrink-0">编号</span>
								<span className="w-40 shrink-0">日期</span>
								<span className="flex-1">纪念日</span>
								<span className="w-36 shrink-0 text-right">倒计时</span>
							</div>

							{anniversaries.length > 0 ? (
								anniversaries.map((item, index) => {
									const nextDate = getNextAnniversaryDate(
										item.date,
										item.type,
										now,
									);
									const daysLeft = daysUntil(nextDate, now);
									const parts = parseAnniversaryMonthDay(item.date);
									return (
										<Reveal delay={Math.min(index, 4) * 0.08} key={item.id}>
											<article className="group border-b border-border py-7 transition-colors duration-500 hover:bg-rose/[0.04] sm:py-9">
												<div className="flex items-start gap-4 sm:gap-6">
													<p className="w-10 shrink-0 pt-2 font-mono text-caption tracking-[0.15em] text-rose md:w-14">
														No.{String(index + 1).padStart(2, "0")}
													</p>

													<div className="hidden w-40 shrink-0 md:block">
														{parts ? (
															<p className="font-serif text-5xl leading-none font-light tracking-tight tabular-nums transition-transform duration-500 group-hover:-translate-y-0.5">
																{String(parts.month).padStart(2, "0")}
																<span className="text-rose">.</span>
																{String(parts.day).padStart(2, "0")}
															</p>
														) : (
															<p className="font-serif text-2xl leading-tight font-light">
																{formatAnniversaryDisplayDate(
																	item.date,
																	item.type,
																)}
															</p>
														)}
														<p className="mt-2.5 text-caption tracking-[0.15em] text-muted-foreground">
															{formatAnniversaryDisplayDate(
																item.date,
																item.type,
															)}
														</p>
														<p className="mt-1 text-micro tracking-[0.25em] text-muted-foreground/70 uppercase">
															{getAnniversaryTypeLabel(item.type)}
														</p>
													</div>

													<div className="min-w-0 flex-1">
														<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
															<h3 className="font-serif text-2xl leading-tight font-medium tracking-wide transition-colors duration-300 group-hover:text-rose-deep sm:text-[2rem] dark:group-hover:text-rose-light">
																{item.title}
															</h3>
															{item.isPrimary ? (
																<span className="border border-rose px-1.5 py-px text-micro tracking-[0.3em] text-rose">
																	封面
																</span>
															) : null}
															{daysLeft === 0 ? (
																<span className="bg-rose px-1.5 py-px text-micro font-semibold tracking-[0.3em] text-white">
																	就是今天
																</span>
															) : null}
														</div>
														<p className="mt-2 text-caption tracking-[0.15em] text-muted-foreground md:hidden">
															{formatAnniversaryDisplayDate(
																item.date,
																item.type,
															)}{" "}
															· {getAnniversaryTypeLabel(item.type)}
														</p>
														{item.description ? (
															<p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
																{item.description}
															</p>
														) : null}
														<p className="mt-4 text-micro tracking-[0.2em] text-muted-foreground/60">
															记录于 {formatDisplayDateTime(item.createdAt)}
															{nextDate
																? ` · 下一次 ${formatDisplayDate(nextDate)}`
																: " · 已珍藏在回忆里"}
														</p>
														<HairlineProgress
															className="mt-5 max-w-xl"
															daysLeft={daysLeft}
														/>
													</div>

													<div className="w-20 shrink-0 text-right sm:w-36">
														{daysLeft === null ? (
															<p className="font-serif text-3xl font-light tracking-[0.15em] text-muted-foreground sm:text-4xl">
																珍藏
															</p>
														) : daysLeft === 0 ? (
															<p className="font-serif text-3xl font-medium text-rose sm:text-4xl">
																今天
															</p>
														) : (
															<>
																<p className="font-serif text-5xl leading-none font-light tabular-nums sm:text-6xl">
																	{daysLeft}
																</p>
																<p className="mt-2 text-micro tracking-[0.4em] text-muted-foreground">
																	天后
																</p>
															</>
														)}
													</div>
												</div>
											</article>
										</Reveal>
									);
								})
							) : (
								<p className="border-b border-border py-16 text-center font-serif text-xl font-light text-muted-foreground">
									还没有设置纪念日，日子正在路上。
								</p>
							)}
						</div>
					</div>

					{/* —— 版权页式收尾 —— */}
					<div className="mt-16 border-t-[3px] border-foreground pt-1.5 dark:border-paper/70">
						<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-foreground/70 pt-4 dark:border-paper/40">
							<p className="flex items-center gap-2 font-serif text-sm tracking-[0.3em]">
								纪念日特刊 · 完
								<ArrowDownRight className="size-4 text-rose" />
							</p>
							<p className="text-micro tracking-[0.3em] text-muted-foreground uppercase">
								Every day counts — see you on the day
							</p>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
