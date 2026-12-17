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
 * 公开页共用的杂志式全宽头图：出血照片缓慢推近（Ken Burns），
 * 超大描边编号压在右上角作背景，标题 clamp 宋体大字 + 粗细线 + kicker。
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
				"relative isolate flex min-h-[34rem] items-end overflow-hidden sm:min-h-[68vh]",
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
			<div className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.5),rgba(0,0,0,0.28)_42%,rgba(0,0,0,0.62)_76%,rgba(0,0,0,0.72)_88%,var(--background)_100%)]" />
			<div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
			{/* 玫瑰金光晕，呼应首页 aurora */}
			<div className="hero-aurora pointer-events-none absolute inset-0 -z-10 opacity-60 mix-blend-screen" />

			{/* 超大描边编号背景，右上角出血裁切 */}
			{chapter ? (
				<span
					aria-hidden
					className="text-outline-paper pointer-events-none absolute -top-6 right-0 translate-x-[18%] font-serif text-[clamp(10rem,28vw,22rem)] leading-none font-light select-none"
				>
					{chapter}
				</span>
			) : null}

			{effect !== "stars" ? (
				<FallingPetals className="pointer-events-none absolute inset-0 h-full w-full" />
			) : null}
			{effect !== "petals" ? (
				<Starfield className="pointer-events-none absolute inset-0 h-full w-full" />
			) : null}

			<div className="memory-shell relative w-full pt-32 pb-14 sm:pb-16">
				<Reveal>
					{/* 粗线 + kicker 行 */}
					<p className="flex items-center gap-4 text-xs font-medium tracking-[0.4em] text-white uppercase [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
						<span className="h-[3px] w-14 bg-white" aria-hidden />
						{chapter ? (
							<span className="font-mono tracking-[0.2em] text-rose-light">No. {chapter}</span>
						) : null}
						{kicker}
						<span className="hidden h-px flex-1 bg-white/30 sm:block" aria-hidden />
					</p>
					{/* 标题不对称右移，与 kicker 错位 */}
					<h1 className="mt-6 font-serif text-[clamp(3.5rem,9vw,7rem)] leading-[1.05] font-light tracking-[0.04em] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)] sm:ml-16">
						{title}
					</h1>
					<p className="mt-7 max-w-xl border-l-[3px] border-rose-light pl-5 text-sm leading-relaxed text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.7)] sm:ml-16 sm:text-base">
						{line}
					</p>
					{children ? <div className="mt-8 sm:ml-16">{children}</div> : null}
				</Reveal>
			</div>

			<p className="absolute right-4 bottom-3 bg-black/35 px-2 py-1 text-micro tracking-[0.25em] text-white/90 uppercase [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
				氛围照片来自 Pexels
			</p>
		</section>
	);
}
