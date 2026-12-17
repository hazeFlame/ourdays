"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, MapPin, UserCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";

import type { MemoryTimelineEvent, MemoryPhoto } from "@/lib/content";
import { formatDisplayDateTime } from "@/lib/date";

export function TimelineList({
	events,
	photos,
}: {
	events: MemoryTimelineEvent[];
	photos?: MemoryPhoto[];
}) {
	const reduceMotion = useReducedMotion();
	const [previewState, setPreviewState] = useState<{ photos: MemoryPhoto[]; index: number } | null>(null);

	return (
		<>
			<div className="relative flex flex-row overflow-x-auto gap-4 pb-4 sm:flex-col sm:space-y-6 sm:overflow-x-visible sm:pb-0 scroll-smooth">
				{/* 发光渐变时间轴线：玫瑰到金色，带一层柔光晕染 */}
				<div className="absolute top-2 left-[15px] hidden h-[calc(100%-1rem)] w-[3px] rounded-full bg-gradient-to-b from-[#d96c82] via-[#c5a880] to-transparent opacity-70 blur-[3px] sm:block" />
				<div className="absolute top-2 left-4 hidden h-[calc(100%-1rem)] w-px bg-gradient-to-b from-[#d96c82] via-[#c5a880] to-transparent sm:block" />
				{events.map((event, index) => (
					<motion.article
						className="relative w-[340px] max-w-[85vw] shrink-0 pl-0 sm:w-auto sm:shrink sm:pl-12"
						initial={reduceMotion ? false : { opacity: 0, x: 32 }}
						key={event.id}
						transition={{ duration: 0.7, delay: Math.min(index, 4) * 0.1, ease: [0.22, 1, 0.36, 1] }}
						viewport={{ once: true, margin: "-60px" }}
						whileInView={{ opacity: 1, x: 0 }}
					>
						{/* 移动端顶部显示的 地点、时间和记录人 */}
						<div className="flex flex-col items-center text-center text-xs text-muted-foreground mb-1.5 sm:hidden">
							{event.location && (
								<span className="inline-flex items-center gap-1 font-semibold text-foreground text-sm">
									<MapPin className="size-3.5 text-primary" />
									{event.location}
								</span>
							)}
							<div className="flex items-center gap-2 mt-0.5">
								<span className="text-[10px] text-muted-foreground/70">
									{formatDisplayDateTime(event.createdAt)}
								</span>
								{event.createdBy && (
									<span className="text-[10px] text-muted-foreground/60 border-l pl-2 flex items-center gap-1">
										<UserCircle2 className="size-3 text-muted-foreground/45" />
										{event.createdBy}
									</span>
								)}
							</div>
						</div>

						{/* 移动端横排拼接时间轴线及小圆点 */}
						<div className="relative flex items-center justify-center h-8 mb-2 sm:hidden">
							{/* 左半段线：第一张卡片不显示 */}
							{index > 0 && <div className="absolute left-0 right-1/2 top-1/2 h-px bg-gradient-to-r from-transparent via-[#c5a880]/70 to-[#d96c82]/80" />}
							{/* 右半段线：最后一张卡片不显示 */}
							{index < events.length - 1 && <div className="absolute left-1/2 right-0 top-1/2 h-px bg-gradient-to-r from-[#d96c82]/80 via-[#c5a880]/70 to-transparent" />}
							{/* 圆心 */}
							<div className="z-10 grid size-6 place-items-center rounded-full border border-[#d96c82]/40 bg-background shadow-[0_0_14px_rgba(217,108,130,0.55)]">
								<Heart className="size-3 fill-[#d96c82] text-[#d96c82]" />
							</div>
						</div>

						{/* 桌面端直立时间轴圆点：仅在桌端显示 */}
						<div className="absolute left-0 top-1.5 hidden size-8 place-items-center rounded-full border border-[#d96c82]/40 bg-background shadow-[0_0_18px_rgba(217,108,130,0.5)] sm:grid">
							<span className="absolute size-3 animate-ping rounded-full bg-[#d96c82]/30 [animation-duration:2.8s]" />
							<Heart className="animate-heartbeat relative size-3.5 fill-[#d96c82] text-[#d96c82]" />
						</div>

						<div className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 transition duration-500 hover:-translate-y-1 hover:border-[#d96c82]/50 hover:shadow-[0_24px_48px_-20px_rgba(217,108,130,0.5)]">
						{/* 卡片顶部玫瑰金渐变线，悬停时亮起 */}
						<span className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#d96c82] via-[#c5a880] to-transparent opacity-40 transition duration-500 group-hover:opacity-100" />
						<span className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[130%]" />
							{/* 桌面端卡片内部的 地点和时间 展示栏：仅在桌端显示 */}
							<div className="hidden sm:flex flex-wrap items-center gap-2.5 text-[10px] tracking-wider font-semibold text-muted-foreground uppercase mb-3">
								{event.location ? (
									<span className="inline-flex items-center gap-1">
										<MapPin className="size-3 text-primary/80" />
										{event.location}
									</span>
								) : null}
								<span className="rounded-sm bg-secondary px-1.5 py-0.5">
									{event.visibility === "private" ? "私密" : "公开"}
								</span>
								<span className="text-muted-foreground/60 font-medium lowercase">记录于 {formatDisplayDateTime(event.createdAt)}</span>
							</div>

							<div className="flex items-start justify-between gap-2">
								<h3 className="text-base font-semibold tracking-tight text-foreground leading-snug">{event.title}</h3>
								<span className="rounded-sm bg-secondary px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-muted-foreground uppercase shrink-0 sm:hidden">
									{event.visibility === "private" ? "私密" : "公开"}
								</span>
							</div>

							{event.description ? (
								<p className="mt-3 text-xs leading-relaxed text-muted-foreground/90 whitespace-pre-line">
									{event.description}
								</p>
							) : null}

							{/* 关联的主题相册缩略图列表 */}
							{photos && event.photoId && (() => {
								const targetPhoto = photos.find((p) => p.id === event.photoId);
								const albumTitle = targetPhoto?.title;
								if (!albumTitle) return null;
								const albumPhotos = photos.filter((p) => p.title === albumTitle);
								if (albumPhotos.length === 0) return null;
								return (
									<div className="mt-4 space-y-2 border-t border-border/30 pt-3">
										<p className="text-[10px] font-semibold text-primary/90 flex items-center gap-1.5 tracking-wider uppercase">
											<span>关联相册：{albumTitle}</span>
											<span className="rounded-sm bg-secondary px-1.5 py-0.5 font-semibold text-[9px] text-muted-foreground">
												{albumPhotos.length} 张照片
											</span>
										</p>
										<div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
											{albumPhotos.map((photo, pIdx) => (
												<button
													key={photo.id}
													className="relative size-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted transition hover:opacity-90 active:scale-[0.96]"
													onClick={() => setPreviewState({ photos: albumPhotos, index: pIdx })}
													type="button"
												>
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img
														alt={photo.title}
														className="h-full w-full object-cover"
														src={photo.thumbnailUrl ?? photo.url ?? ""}
													/>
												</button>
											))}
										</div>
									</div>
								);
							})()}

							{event.createdBy ? (
								<p className="hidden sm:flex mt-4 items-center gap-1.5 text-[10px] tracking-wider text-muted-foreground/80 font-medium border-t border-border/30 pt-3">
									<UserCircle2 className="size-3 text-muted-foreground/60" />
									由 {event.createdBy} 记录
								</p>
							) : null}
						</div>
					</motion.article>
				))}
			</div>

			{/* 大图放大预览 Modal */}
			{previewState && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
					onClick={(e) => { if (e.target === e.currentTarget) setPreviewState(null); }}
				>
					<button
						className="absolute right-4 top-4 text-white hover:text-white/80 z-50"
						onClick={() => setPreviewState(null)}
						type="button"
					>
						<X className="size-6" />
					</button>

					{/* 左右切换 */}
					<div className="relative flex items-center justify-center w-full max-w-4xl max-h-[80vh]">
						{previewState.photos.length > 1 && (
							<>
								<button
									className="absolute left-2 z-10 grid size-10 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60 transition active:scale-95"
									onClick={() => setPreviewState({
										...previewState,
										index: (previewState.index - 1 + previewState.photos.length) % previewState.photos.length
									})}
									type="button"
								>
									<ChevronLeft className="size-6" />
								</button>
								<button
									className="absolute right-2 z-10 grid size-10 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60 transition active:scale-95"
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

						{/* 大图 */}
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							alt={previewState.photos[previewState.index].title}
							className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-lg select-none"
							src={previewState.photos[previewState.index].url ?? ""}
						/>
					</div>

					{/* 描述信息 */}
					<div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center text-white space-y-1 bg-black/45 px-4 py-2 rounded-xl backdrop-blur-md">
						<p className="text-sm font-medium">{previewState.photos[previewState.index].title}</p>
						{previewState.photos[previewState.index].description && (
							<p className="text-xs text-white/70 max-w-[280px] sm:max-w-md line-clamp-2">{previewState.photos[previewState.index].description}</p>
						)}
						<p className="text-xs text-white/50">{previewState.index + 1} / {previewState.photos.length}</p>
					</div>
				</div>
			)}
		</>
	);
}
