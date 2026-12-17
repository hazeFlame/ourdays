import type { ReactNode } from "react";

import { FallingPetals } from "@/components/effects/falling-petals";
import { Reveal } from "@/components/effects/reveal";
import { Starfield } from "@/components/effects/starfield";
import { cn } from "@/lib/utils";

/**
 * Pexels 免费授权氛围照片（https://www.pexels.com/license/），
 * 直接走 Pexels CDN 并用尺寸参数控制体积。
 */
export function pexelsImage(id: number, width = 1600) {
	return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

type PageHeroProps = {
	/** 英文小字，如 "Our Story" */
	kicker: string;
	title: string;
	/** 一句浪漫文案 */
	line: string;
	/** Pexels 照片 id */
	imageId: number;
	imageAlt: string;
	/** 头图上的粒子效果：飘落花瓣/雪、星光，或两者叠加 */
	effect?: "petals" | "stars" | "both";
	/** 标题下方可放按钮等额外内容 */
	children?: ReactNode;
	className?: string;
	/** 编号章节，如 "02" */
	chapter?: string;
};

/**
 * 公开页共用的全宽氛围头图：背景照片缓慢推近（Ken Burns），
 * 叠渐变遮罩与粒子，底部与页面背景自然衔接。
 */
export function PageHero({
	kicker,
	title,
	line,
	imageId,
	imageAlt,
	effect = "petals",
	children,
	className,
	chapter,
}: PageHeroProps) {
	return (
		<section
			className={cn(
				"relative isolate flex min-h-[26rem] items-end overflow-hidden sm:min-h-[52vh]",
				className,
			)}
		>
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img
				alt={imageAlt}
				className="animate-ken-burns absolute inset-0 -z-20 h-full w-full object-cover"
				fetchPriority="high"
				src={pexelsImage(imageId, 1920)}
			/>
			{/* 渐变遮罩：压暗保证文字可读，底部融进页面背景 */}
			<div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/20 to-background" />
			<div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/45 via-transparent to-transparent" />
			{/* 玫瑰金光晕，呼应首页 aurora */}
			<div className="hero-aurora pointer-events-none absolute inset-0 -z-10 opacity-70 mix-blend-screen" />

			{effect !== "stars" ? (
				<FallingPetals className="pointer-events-none absolute inset-0 h-full w-full" />
			) : null}
			{effect !== "petals" ? (
				<Starfield className="pointer-events-none absolute inset-0 h-full w-full" />
			) : null}

			<div className="memory-shell relative w-full pt-28 pb-14 sm:pb-16">
				<Reveal>
					<p className="flex items-center gap-3 text-xs font-medium tracking-[0.35em] text-white/75 uppercase">
						{chapter ? <span className="font-mono text-rose-soft">{chapter}</span> : null}
						<span className="h-px w-10 bg-white/40" aria-hidden />
						{kicker}
					</p>
					<h1 className="mt-4 font-serif text-4xl font-light tracking-wide text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)] sm:text-6xl">
						{title}
					</h1>
					<p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
						{line}
					</p>
					{children ? <div className="mt-7">{children}</div> : null}
				</Reveal>
			</div>

			<p className="absolute right-4 bottom-3 text-micro tracking-wider text-white/45">
				氛围照片来自 Pexels
			</p>
		</section>
	);
}
