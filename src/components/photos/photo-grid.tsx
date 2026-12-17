"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";

import type { MemoryPhoto } from "@/lib/content";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fallbackGradients = [
	"from-rose/50 via-gold/40 to-night-700",
	"from-gold/50 via-rose/35 to-night-800",
	"from-night-700 via-rose/40 to-gold/50",
	"from-rose/35 via-night-800 to-gold/45",
];

type PhotoGroup = {
	title: string;
	photos: MemoryPhoto[];
};

function groupPhotosByTitle(photos: MemoryPhoto[]): PhotoGroup[] {
	const map = new Map<string, MemoryPhoto[]>();
	for (const photo of photos) {
		const key = photo.title;
		if (!map.has(key)) map.set(key, []);
		map.get(key)!.push(photo);
	}
	return Array.from(map.entries()).map(([title, photos]) => ({ title, photos }));
}

function PhotoTile({
	photo,
	fallbackIndex,
}: {
	photo: MemoryPhoto;
	fallbackIndex: number;
}) {
	const url = photo.thumbnailUrl ?? photo.url;
	if (url) {
		return (
			<Image
				alt={photo.title}
				className="h-full w-full object-cover transition duration-[1400ms] ease-out group-hover:scale-[1.06]"
				fill
				sizes="(min-width: 1024px) 55vw, (min-width: 640px) 50vw, 100vw"
				src={url}
				unoptimized
			/>
		);
	}
	return (
		<div
			className={`h-full w-full bg-linear-to-br ${fallbackGradients[fallbackIndex % fallbackGradients.length]}`}
		/>
	);
}

/**
 * 画廊拼贴节奏（相册页）：12 栏不对称网格，
 * 大小跨度与纵向偏移交替，照片贴齐视口边缘出血。
 */
const galleryPattern = [
	{ span: "sm:col-span-7", aspect: "aspect-[16/11]", offset: "" },
	{ span: "sm:col-span-5", aspect: "aspect-[4/5]", offset: "sm:mt-28" },
	{ span: "sm:col-span-4", aspect: "aspect-[3/4]", offset: "sm:-mt-10" },
	{ span: "sm:col-span-8", aspect: "aspect-[16/10]", offset: "sm:mt-16" },
	{ span: "sm:col-span-5", aspect: "aspect-[4/5]", offset: "" },
	{ span: "sm:col-span-7", aspect: "aspect-[16/11]", offset: "sm:mt-24" },
];

/** 首页/私密页的编辑式网格：同样不对称，但收在版心内。 */
const editorialPattern = [
	{ span: "sm:col-span-7", aspect: "aspect-[16/11]", offset: "" },
	{ span: "sm:col-span-5", aspect: "aspect-[4/5]", offset: "sm:mt-14" },
	{ span: "sm:col-span-5", aspect: "aspect-[4/5]", offset: "" },
	{ span: "sm:col-span-7", aspect: "aspect-[16/11]", offset: "sm:mt-14" },
];

function AlbumCover({
	group,
	fallbackIndex,
	aspectClass = "aspect-[4/5]",
}: {
	group: PhotoGroup;
	fallbackIndex: number;
	aspectClass?: string;
}) {
	const { photos } = group;
	const count = photos.length;

	if (count === 1) {
		return (
			<div className={`relative ${aspectClass} overflow-hidden bg-secondary`}>
				<PhotoTile fallbackIndex={fallbackIndex} photo={photos[0]} />
			</div>
		);
	}

	if (count === 2) {
		return (
			<div className={`relative ${aspectClass} grid grid-cols-2 gap-1 overflow-hidden bg-background`}>
				{photos.slice(0, 2).map((p, i) => (
					<div className="relative overflow-hidden bg-secondary" key={p.id}>
						<PhotoTile fallbackIndex={fallbackIndex + i} photo={p} />
					</div>
				))}
			</div>
		);
	}

	if (count === 3) {
		return (
			<div className={`relative ${aspectClass} grid grid-cols-2 gap-1 overflow-hidden bg-background`}>
				<div className="relative row-span-2 overflow-hidden bg-secondary">
					<PhotoTile fallbackIndex={fallbackIndex} photo={photos[0]} />
				</div>
				<div className="relative overflow-hidden bg-secondary">
					<PhotoTile fallbackIndex={fallbackIndex + 1} photo={photos[1]} />
				</div>
				<div className="relative overflow-hidden bg-secondary">
					<PhotoTile fallbackIndex={fallbackIndex + 2} photo={photos[2]} />
				</div>
			</div>
		);
	}

	// 4+: 2×2 grid
	const tiles = photos.slice(0, 4);
	const extra = count - 4;
	return (
		<div className={`relative ${aspectClass} grid grid-cols-2 grid-rows-2 gap-1 overflow-hidden bg-background`}>
			{tiles.map((p, i) => (
				<div className="relative overflow-hidden bg-secondary" key={p.id}>
					<PhotoTile fallbackIndex={fallbackIndex + i} photo={p} />
					{i === 3 && extra > 0 && (
						<div className="absolute inset-0 flex items-center justify-center bg-black/60 font-serif text-3xl font-light text-white">
							+{extra}
						</div>
					)}
				</div>
			))}
		</div>
	);
}

export function PhotoGrid({
	photos,
	maxGroups,
	masonry = false,
}: {
	photos: MemoryPhoto[];
	maxGroups?: number;
	/** 画廊拼贴排版（相册页专用）：全宽出血 + 不对称错位网格 */
	masonry?: boolean;
}) {
	const reduceMotion = useReducedMotion();
	const [selectedGroup, setSelectedGroup] = useState<PhotoGroup | null>(null);
	const [photoIndex, setPhotoIndex] = useState(0);

	const groups = groupPhotosByTitle(photos);
	const visibleGroups = maxGroups ? groups.slice(0, maxGroups) : groups;

	const openGroup = (group: PhotoGroup) => {
		setSelectedGroup(group);
		setPhotoIndex(0);
	};

	const closeGroup = () => {
		setSelectedGroup(null);
		setPhotoIndex(0);
	};

	const prev = () =>
		setPhotoIndex((i) => (i - 1 + selectedGroup!.photos.length) % selectedGroup!.photos.length);
	const next = () =>
		setPhotoIndex((i) => (i + 1) % selectedGroup!.photos.length);

	if (visibleGroups.length === 0) {
		return (
			<div className="border-y-4 border-foreground py-16 text-center">
				<p className="font-serif text-3xl font-light tracking-wide sm:text-4xl">墙面还空着，等第一张照片。</p>
				<p aria-hidden className="mt-4 font-hand text-base text-rose/85">把我们贴上来吧 ♡</p>
			</div>
		);
	}

	return (
		<>
			<div
				className={
					masonry
						? // 突破版心：整幅拼贴贴齐视口左右边缘出血
							"relative left-1/2 grid w-screen -translate-x-1/2 gap-x-2 gap-y-20 sm:grid-cols-12 sm:gap-x-3"
						: "grid gap-x-8 gap-y-16 sm:grid-cols-12"
				}
			>
				{visibleGroups.map((group, index) => {
					const cover = group.photos[0];
					const pattern = masonry
						? galleryPattern[index % galleryPattern.length]
						: editorialPattern[index % editorialPattern.length];
					const number = String(index + 1).padStart(2, "0");
					return (
						<motion.button
							className={cn(
								"group relative block w-full text-left",
								pattern.span,
								pattern.offset,
							)}
							initial={reduceMotion ? false : { opacity: 0, y: 44 }}
							key={group.title}
							onClick={() => openGroup(group)}
							transition={{ duration: 0.8, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
							type="button"
							viewport={{ once: true, margin: "-60px" }}
							whileInView={{ opacity: 1, y: 0 }}
						>
							<div className="relative">
								<AlbumCover
									aspectClass={pattern.aspect}
									fallbackIndex={index}
									group={group}
								/>
								{/* 超大编号压在照片左上角 */}
								<span
									aria-hidden
									className="pointer-events-none absolute -top-7 left-3 z-10 font-serif text-7xl leading-none font-light text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.55)] select-none sm:-top-9 sm:left-5 sm:text-8xl"
								>
									{number}
								</span>
								{/* 手写批注点缀 */}
								{index % 3 === 1 && (
									<span
										aria-hidden
										className="absolute right-4 bottom-4 z-10 -rotate-3 bg-background/85 px-2.5 py-1 font-hand text-base text-rose backdrop-blur-sm"
									>
										这一张，舍不得删 ♡
									</span>
								)}
								<span className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition duration-700 group-hover:opacity-100" />
							</div>

							{/* 标题牌错位压住照片下缘 */}
							<div className={cn("relative z-10", masonry ? "px-6 sm:px-8" : "px-0")}>
								<div className="-mt-9 w-fit max-w-full border-t-4 border-rose bg-background/95 px-4 py-3 backdrop-blur-sm transition duration-500 group-hover:-translate-y-1 sm:-mt-11 sm:px-5">
									<h3 className="font-serif text-2xl leading-tight font-light tracking-wide text-balance sm:text-3xl">
										{group.title}
									</h3>
								</div>
								<p className="mt-4 line-clamp-2 max-w-md text-sm leading-relaxed text-muted-foreground">
									{cover.description || "这个相册还在等一句说明。"}
								</p>
								<div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-foreground/30 pt-3 font-mono text-micro tracking-[0.25em] text-muted-foreground uppercase">
									<span className="text-rose">No. {number}</span>
									<span>
										{group.photos.length} 张 · {cover.visibility === "private" ? "私密" : "公开"}
									</span>
									{cover.location ? (
										<span className="inline-flex items-center gap-1">
											<MapPin className="size-3 text-rose" />
											{cover.location}
										</span>
									) : null}
									<span className="tracking-wider normal-case">
										{formatDisplayDate(cover.createdAt)}
									</span>
								</div>
							</div>
						</motion.button>
					);
				})}
			</div>

			{selectedGroup ? (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs animate-in fade-in duration-200"
					onClick={(e) => { if (e.target === e.currentTarget) closeGroup(); }}
				>
					<div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden bg-background shadow-night">
						{/* Header：粗线 + 超大编号 */}
						<div className="flex shrink-0 items-end justify-between gap-4 border-b-4 border-foreground px-5 py-4 sm:px-7">
							<div className="flex items-end gap-4">
								<p
									aria-hidden
									className="font-serif text-5xl leading-none font-light text-rose tabular-nums"
								>
									{String(photoIndex + 1).padStart(2, "0")}
								</p>
								<div className="space-y-1 pb-0.5">
									<h2 className="font-serif text-xl leading-tight font-light tracking-wide text-foreground sm:text-2xl">
										{selectedGroup.title}
									</h2>
									<p className="font-mono text-micro tracking-[0.3em] text-muted-foreground uppercase">
										{photoIndex + 1} / {selectedGroup.photos.length} Photos
									</p>
								</div>
							</div>
							<Button onClick={closeGroup} size="icon" type="button" variant="ghost" className="size-9 shrink-0 rounded-none">
								<X className="size-5" />
								<span className="sr-only">关闭</span>
							</Button>
						</div>

						{/* Thumbnail strip (top) */}
						{selectedGroup.photos.length > 1 && (
							<div className="flex shrink-0 gap-2 overflow-x-auto border-b px-3 py-2">
								{selectedGroup.photos.map((p, i) => {
									const thumbUrl = p.thumbnailUrl ?? p.url;
									return (
										<button
											className={cn(
												"relative size-14 shrink-0 overflow-hidden border-2 transition",
												i === photoIndex
													? "border-rose"
													: "border-transparent opacity-50 hover:opacity-80",
											)}
											key={p.id}
											onClick={() => setPhotoIndex(i)}
											type="button"
										>
											{thumbUrl ? (
												<Image
													alt={p.title}
													className="h-full w-full object-cover"
													fill
													sizes="56px"
													src={thumbUrl}
													unoptimized
												/>
											) : (
												<div className="h-full w-full bg-muted" />
											)}
										</button>
									);
								})}
							</div>
						)}

						{/* Large image (middle, fills remaining space) */}
						<div className="relative min-h-0 flex-1 bg-black">
							{selectedGroup.photos[photoIndex].url ? (
								<Image
									alt={selectedGroup.photos[photoIndex].title}
									className="h-full w-full object-contain"
									fill
									sizes="(min-width: 768px) 896px, 100vw"
									src={selectedGroup.photos[photoIndex].url!}
									unoptimized
								/>
							) : (
								<div className="grid h-full place-items-center bg-linear-to-br from-rose via-gold to-night-700 px-6 text-center font-serif text-4xl font-light tracking-wide text-white">
									{selectedGroup.title}
								</div>
							)}

							{/* Prev / Next */}
							{selectedGroup.photos.length > 1 && (
								<>
									<button
										className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center border border-white/35 bg-black/40 text-white transition hover:bg-black/70 active:scale-95"
										onClick={prev}
										type="button"
									>
										<ChevronLeft className="size-6" />
									</button>
									<button
										className="absolute top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center border border-white/35 bg-black/40 text-white transition hover:bg-black/70 active:scale-95"
										onClick={next}
										type="button"
									>
										<ChevronRight className="size-6" />
									</button>
								</>
							)}
						</div>

						{/* Info footer */}
						<div className="shrink-0 border-t px-5 py-4 sm:px-7">
							{selectedGroup.photos[photoIndex].description ? (
								<p className="mb-2 font-serif text-base font-light tracking-wide text-foreground/90">
									{selectedGroup.photos[photoIndex].description}
								</p>
							) : null}
							<div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-micro tracking-[0.25em] text-muted-foreground uppercase">
								{selectedGroup.photos[photoIndex].location ? (
									<span className="inline-flex items-center gap-1">
										<MapPin className="size-3 text-rose" />
										{selectedGroup.photos[photoIndex].location}
									</span>
								) : null}
								<span className="tracking-wider normal-case">
									记录于 {formatDisplayDateTime(selectedGroup.photos[photoIndex].createdAt)}
								</span>
							</div>
						</div>
					</div>
				</div>
			) : null}
		</>
	);
}
