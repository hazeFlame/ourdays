"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, MapPin, UserCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";

import type { MemoryTimelineEvent, MemoryPhoto } from "@/lib/content";
import { formatDisplayDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";

/** 把事件日期拆成年/月/日（Asia/Shanghai），供报纸式超大日期栏排版。 */
function dateParts(value: Date | string) {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) {
		return { year: "····", month: "--", day: "--" };
	}
	const parts = new Intl.DateTimeFormat("en-US", {
		day: "2-digit",
		month: "2-digit",
		timeZone: "Asia/Shanghai",
		year: "numeric",
	}).formatToParts(date);
	const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "--";
	return { year: pick("year"), month: pick("month"), day: pick("day") };
}

export function TimelineList({
	events,
	photos,
}: {
	events: MemoryTimelineEvent[];
	photos?: MemoryPhoto[];
}) {
	const reduceMotion = useReducedMotion();
	const [previewState, setPreviewState] = useState<{ photos: MemoryPhoto[]; index: number } | null>(null);

	if (events.length === 0) {
		return (
			<div className="border-y-4 border-foreground py-16 text-center">
				<p className="font-serif text-3xl font-light tracking-wide sm:text-4xl">这一版，还在等第一条新闻。</p>
				<p aria-hidden className="mt-4 font-hand text-base text-rose/85">把我们的日子记下来吧 ♡</p>
			</div>
		);
	}

	return (
		<>
			{/* 报纸年表：细线网格贯穿全表，左侧超大日期栏，条目如报纸新闻 */}
			<div className="border-t-4 border-foreground">
				<div aria-hidden className="mt-1 border-t border-foreground/60" />
				{events.map((event, index) => {
					const { year, month, day } = dateParts(event.eventDate);
					const isNewYear = index === 0 || dateParts(events[index - 1].eventDate).year !== year;
					const albumPhotos = (() => {
						if (!photos || !event.photoId) return null;
						const albumTitle = photos.find((p) => p.id === event.photoId)?.title;
						if (!albumTitle) return null;
						const album = photos.filter((p) => p.title === albumTitle);
						return album.length > 0 ? { title: albumTitle, photos: album } : null;
					})();

					return (
						<div key={event.id}>
							{/* 年份分隔：超大年份数字横贯版面 */}
							{isNewYear && (
								<div className="relative flex items-end gap-4 overflow-hidden pt-14 pb-2 sm:gap-8">
									<p
										aria-hidden
										className="font-serif text-[clamp(4.5rem,14vw,10rem)] leading-[0.85] font-light tracking-tight text-foreground/12 select-none"
									>
										{year}
									</p>
									<p className="pb-3 font-mono text-micro tracking-[0.35em] text-rose uppercase sm:pb-5">
										Anno {year}
										<span aria-hidden className="mt-2 block h-px w-16 bg-rose/60 sm:w-24" />
									</p>
									<p
										aria-hidden
										className="writing-vertical absolute top-14 right-0 hidden font-serif text-sm text-muted-foreground/60 lg:block"
									>
										这一年的我们
									</p>
								</div>
							)}

							<motion.article
								className="group grid grid-cols-[4.75rem_1fr] border-t border-foreground/25 sm:grid-cols-[9rem_1fr] lg:grid-cols-[12rem_1fr]"
								initial={reduceMotion ? false : { opacity: 0, y: 28 }}
								transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
								viewport={{ once: true, margin: "-60px" }}
								whileInView={{ opacity: 1, y: 0 }}
							>
								{/* 左侧日期栏：月.日 超大字 + 年份小字，竖线与正文分隔 */}
								<div className="relative border-r border-foreground/25 py-7 pr-4 sm:py-10 sm:pr-7">
									<p className="font-serif text-4xl leading-none font-light tracking-tight tabular-nums sm:text-6xl lg:text-7xl">
										{month}
										<span className="text-rose">.</span>
										{day}
									</p>
									<p className="mt-3 font-mono text-micro tracking-[0.3em] text-muted-foreground tabular-nums">
										{year}
									</p>
									<p className="mt-1 font-mono text-micro tracking-[0.3em] text-muted-foreground/60 uppercase">
										No. {String(index + 1).padStart(2, "0")}
									</p>
									<Heart
										aria-hidden
										className="animate-heartbeat absolute top-8 -right-[7px] size-3.5 fill-rose text-rose sm:top-11"
									/>
								</div>

								{/* 报纸条目：眉题行 / 大标题 / 双栏正文 / 错位小图 */}
								<div className="min-w-0 py-7 pl-5 sm:py-10 sm:pl-9">
									<div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-micro tracking-[0.25em] text-muted-foreground uppercase">
										{event.location ? (
											<span className="inline-flex items-center gap-1 text-foreground/80">
												<MapPin className="size-3 text-rose" />
												{event.location}
											</span>
										) : null}
										<span className="border border-foreground/30 px-1.5 py-0.5">
											{event.visibility === "private" ? "私密" : "公开"}
										</span>
										<span className="normal-case tracking-wider text-muted-foreground/70">
											记录于 {formatDisplayDateTime(event.createdAt)}
										</span>
									</div>

									<h3 className="mt-4 font-serif text-3xl leading-tight font-light tracking-wide text-balance transition-colors duration-500 group-hover:text-rose-deep sm:text-4xl lg:text-5xl dark:group-hover:text-rose">
										{event.title}
									</h3>

									{event.description ? (
										<p className="mt-5 max-w-3xl text-sm leading-[2] whitespace-pre-line text-justify text-foreground/75 [column-gap:2.5rem] [column-rule:1px_solid_var(--border)] lg:columns-2">
											{event.description}
										</p>
									) : null}

									{/* 关联相册：小图错位叠放，像剪报上贴的照片 */}
									{albumPhotos && (
										<div className="mt-7">
											<p className="flex flex-wrap items-baseline gap-x-3 font-mono text-micro tracking-[0.25em] text-rose uppercase">
												<span>关联相册 — {albumPhotos.title}</span>
												<span className="text-muted-foreground/70">
													{albumPhotos.photos.length} 张照片
												</span>
											</p>
											<div className="mt-4 flex flex-wrap items-start pb-3">
												{albumPhotos.photos.map((photo, pIdx) => (
													<button
														className={cn(
															"relative -ml-3 shrink-0 border border-border bg-white p-1 shadow-lift transition duration-500 first:ml-0 hover:z-10 hover:rotate-0 hover:scale-105 active:scale-[0.97] dark:bg-card",
															pIdx % 3 === 0 && "-rotate-3 translate-y-1",
															pIdx % 3 === 1 && "rotate-2",
															pIdx % 3 === 2 && "-rotate-1 translate-y-2",
														)}
														key={photo.id}
														onClick={() =>
															setPreviewState({ photos: albumPhotos.photos, index: pIdx })
														}
														type="button"
													>
														{/* eslint-disable-next-line @next/next/no-img-element */}
														<img
															alt={photo.title}
															className="size-20 object-cover sm:size-24"
															loading="lazy"
															src={photo.thumbnailUrl ?? photo.url ?? ""}
														/>
													</button>
												))}
											</div>
										</div>
									)}

									{event.createdBy ? (
										<p className="mt-6 flex items-center gap-1.5 border-t border-border pt-3 font-mono text-micro tracking-[0.25em] text-muted-foreground/80 uppercase">
											<UserCircle2 className="size-3.5 text-muted-foreground/60" />
											由 {event.createdBy} 记录
										</p>
									) : null}
								</div>
							</motion.article>
						</div>
					);
				})}
				<div aria-hidden className="border-t border-foreground/60" />
				<div aria-hidden className="mt-1 border-t-4 border-foreground" />
				<p className="flex items-baseline justify-between pt-4 font-mono text-micro tracking-[0.35em] text-muted-foreground uppercase">
					<span>End of chronicle</span>
					<span aria-hidden className="font-hand text-base tracking-normal text-rose/85 normal-case">
						明天继续写 ♡
					</span>
				</p>
			</div>

			{/* 大图放大预览 Modal */}
			{previewState && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
					onClick={(e) => { if (e.target === e.currentTarget) setPreviewState(null); }}
				>
					<button
						className="absolute top-4 right-4 z-50 text-white transition hover:text-rose"
						onClick={() => setPreviewState(null)}
						type="button"
					>
						<X className="size-7" />
						<span className="sr-only">关闭</span>
					</button>
					<p
						aria-hidden
						className="absolute top-5 left-6 font-serif text-5xl font-light text-white/35 tabular-nums select-none"
					>
						{String(previewState.index + 1).padStart(2, "0")}
						<span className="text-2xl text-white/25">
							{" "}/ {String(previewState.photos.length).padStart(2, "0")}
						</span>
					</p>

					<div className="relative flex max-h-[80vh] w-full max-w-4xl items-center justify-center">
						{previewState.photos.length > 1 && (
							<>
								<button
									className="absolute left-2 z-10 grid size-11 place-items-center border border-white/35 text-white transition hover:bg-white/15 active:scale-95"
									onClick={() => setPreviewState({
										...previewState,
										index: (previewState.index - 1 + previewState.photos.length) % previewState.photos.length
									})}
									type="button"
								>
									<ChevronLeft className="size-6" />
								</button>
								<button
									className="absolute right-2 z-10 grid size-11 place-items-center border border-white/35 text-white transition hover:bg-white/15 active:scale-95"
									onClick={() => setPreviewState({
										...previewState,
										index: (previewState.index + 1) % previewState.photos.length
									})}
									type="button"
								>
									<ChevronRight className="size-6" />
								</button>
							</>
						)}

						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							alt={previewState.photos[previewState.index].title}
							className="max-h-[75vh] max-w-full object-contain shadow-night select-none"
							src={previewState.photos[previewState.index].url ?? ""}
						/>
					</div>

					<div className="absolute bottom-6 left-1/2 w-max max-w-[92vw] -translate-x-1/2 border-t-2 border-rose bg-black/55 px-5 py-3 text-center text-white backdrop-blur-md">
						<p className="font-serif text-lg font-light tracking-wide">{previewState.photos[previewState.index].title}</p>
						{previewState.photos[previewState.index].description && (
							<p className="mt-1 line-clamp-2 max-w-md text-xs text-white/70">{previewState.photos[previewState.index].description}</p>
						)}
					</div>
				</div>
			)}
		</>
	);
}
