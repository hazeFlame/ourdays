import { CalendarHeart, Sparkles } from "lucide-react";

import { PageHero, pexelsImage } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { NextAnniversary } from "@/components/home/next-anniversary";
import { getAnniversaries } from "@/lib/content";
import {
	formatAnniversaryDisplayDate,
	formatDisplayDateTime,
	getAnniversaryTypeLabel,
	getNextAnniversaryDate,
} from "@/lib/date";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

/** 距离下一次纪念日的进度环：越接近日子，圆环越满、光越亮。 */
function CountdownRing({
	daysLeft,
	isPrimary,
}: {
	daysLeft: number | null;
	isPrimary: boolean;
}) {
	const radius = 26;
	const circumference = 2 * Math.PI * radius;
	// 以一年为周期看进度；一次性且已过去的日子显示满环珍藏
	const progress =
		daysLeft === null ? 1 : Math.min(1, Math.max(0.04, 1 - daysLeft / 365));

	return (
		<div className="relative grid size-16 shrink-0 place-items-center">
			<svg className="absolute inset-0 -rotate-90" viewBox="0 0 64 64">
				<circle
					className="stroke-border/70"
					cx="32"
					cy="32"
					fill="none"
					r={radius}
					strokeWidth="3"
				/>
				<circle
					className="stroke-[#d96c82] transition-[stroke-dashoffset] duration-1000 ease-out"
					cx="32"
					cy="32"
					fill="none"
					r={radius}
					strokeDasharray={circumference}
					strokeDashoffset={circumference * (1 - progress)}
					strokeLinecap="round"
					strokeWidth="3"
					style={{
						filter: "drop-shadow(0 0 5px rgba(217,108,130,0.65))",
					}}
				/>
			</svg>
			<div className="text-center">
				{daysLeft === null ? (
					<CalendarHeart className="mx-auto size-5 text-[#d96c82]" />
				) : daysLeft === 0 ? (
					<Sparkles className="animate-heartbeat mx-auto size-5 text-[#d96c82]" />
				) : (
					<>
						<p className="text-base leading-none font-semibold text-foreground">
							{daysLeft}
						</p>
						<p className="mt-0.5 text-[9px] tracking-wider text-muted-foreground">
							天后
						</p>
					</>
				)}
			</div>
			{isPrimary ? (
				<span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-gradient-to-br from-[#d96c82] to-[#c5a880] shadow-[0_0_10px_rgba(217,108,130,0.9)]" />
			) : null}
		</div>
	);
}

export default async function AnniversariesPage() {
	const anniversaries = await getAnniversaries();
	const now = new Date();

	return (
		<>
			<PageHero
				effect="stars"
				imageAlt="夜空中升起的许多天灯"
				imageId={625789}
				kicker="Anniversaries"
				line="不怕忘记，也不随便对待。重要的日子会在这里等着我们一起靠近。"
				title="纪念日"
			/>

			<div className="border-b border-border/40 pb-16 sm:pb-24">
				<div className="memory-shell space-y-10 pt-10">
					<Reveal>
						<div className="grid items-stretch gap-6 lg:grid-cols-[0.8fr_1.2fr]">
							<div className="relative isolate overflow-hidden rounded-3xl p-7 sm:p-8">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									alt="雪夜里亮着灯的小木屋"
									className="absolute inset-0 -z-10 h-full w-full object-cover"
									loading="lazy"
									src={pexelsImage(30972912, 1200)}
								/>
								<div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/35 to-black/15" />
								<div className="flex h-full min-h-44 flex-col justify-end">
									<p className="text-[10px] tracking-[0.35em] text-white/65 uppercase">
										Every day counts
									</p>
									<p className="mt-2 text-xl leading-relaxed font-light text-white sm:text-2xl">
										日子一天天走，
										<br />
										我们一天天靠近下一个值得庆祝的理由。
									</p>
								</div>
								<p className="absolute right-4 bottom-3 text-[10px] tracking-wider text-white/45">
									氛围照片来自 Pexels
								</p>
							</div>
							<NextAnniversary anniversaries={anniversaries} />
						</div>
					</Reveal>

					<div className="grid gap-5 md:grid-cols-2">
						{anniversaries.map((item, index) => {
							const nextDate = getNextAnniversaryDate(
								item.date,
								item.type,
								now,
							);
							const daysLeft = nextDate
								? Math.max(
										0,
										Math.ceil((nextDate.getTime() - now.getTime()) / DAY_MS),
									)
								: null;
							return (
								<Reveal delay={(index % 2) * 0.12} key={item.id}>
									<article
										className={cn(
											"group relative h-full overflow-hidden rounded-2xl border bg-card p-6 transition duration-500 hover:-translate-y-1",
											item.isPrimary
												? "border-[#d96c82]/50 shadow-[0_24px_48px_-22px_rgba(217,108,130,0.55)] hover:shadow-[0_30px_60px_-22px_rgba(217,108,130,0.7)]"
												: "border-border/60 hover:border-[#d96c82]/40 hover:shadow-[0_24px_48px_-22px_rgba(217,108,130,0.45)]",
										)}
									>
										<span className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#d96c82] via-[#c5a880] to-transparent opacity-50 transition duration-500 group-hover:opacity-100" />
										<span className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[130%]" />
										<div className="relative flex items-start gap-5">
											<CountdownRing
												daysLeft={daysLeft}
												isPrimary={item.isPrimary}
											/>
											<div className="min-w-0 space-y-2">
												<div className="flex flex-wrap items-center gap-2">
													<h2 className="text-base font-semibold tracking-tight text-foreground">
														{item.title}
													</h2>
													{item.isPrimary ? (
														<span className="rounded-full bg-gradient-to-r from-[#d96c82] to-[#c5a880] px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white uppercase shadow-[0_0_14px_rgba(217,108,130,0.55)]">
															主要
														</span>
													) : null}
													{daysLeft === 0 ? (
														<span className="rounded-full bg-[#d96c82]/12 px-2 py-0.5 text-[9px] font-semibold tracking-wider text-[#d96c82] uppercase">
															就是今天
														</span>
													) : null}
												</div>
												<p className="text-xs text-muted-foreground/80">
													{formatAnniversaryDisplayDate(item.date, item.type)}{" "}
													· {getAnniversaryTypeLabel(item.type)}
													{daysLeft === null ? " · 已珍藏在回忆里" : null}
												</p>
												{item.description ? (
													<p className="pt-1 text-xs leading-relaxed text-muted-foreground/90">
														{item.description}
													</p>
												) : null}
												<p className="border-t border-border/30 pt-2 text-[10px] text-muted-foreground/50">
													记录于 {formatDisplayDateTime(item.createdAt)}
												</p>
											</div>
										</div>
									</article>
								</Reveal>
							);
						})}
					</div>
				</div>
			</div>
		</>
	);
}
