"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Flower2, Heart, Images, Leaf, Snowflake, Sun } from "lucide-react";

import { AnimatedNumber } from "@/components/effects/animated-number";
import { currentSeason, FallingPetals } from "@/components/effects/falling-petals";
import { HeartBurst } from "@/components/effects/heart-burst";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/lib/content";
import { useBirthdayMode } from "@/lib/birthday";
import { useChristmasMode } from "@/lib/christmas";
import { authClient } from "@/lib/auth-client";

/** 无自定义头图时的氛围图（Pexels 免费授权） */
const FALLBACK_HERO_IMAGE =
	"https://images.pexels.com/photos/5785090/pexels-photo-5785090.jpeg?auto=compress&cs=tinysrgb&w=1920";

export function HomeHero({
	loveDays,
	settings,
}: {
	loveDays: number;
	settings: SiteSettings;
}) {
	const reduceMotion = useReducedMotion();
	const season = currentSeason();
	const SeasonIcon = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake }[season];
	const seasonEn = { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" }[season];
	const birthday = useBirthdayMode();
	const christmas = useChristmasMode();
	const seasonGreeting = birthday ? "生日快乐，今天整片星空都是你的" : christmas ? "圣诞快乐，今晚的雪是为你下的" : {
		spring: "春天快乐，花开的时候想起你",
		summer: "夏天快乐，萤火虫替我陪你",
		autumn: "秋天快乐，落叶都是信",
		winter: "冬天快乐，下雪的时候最想抱你",
	}[season];

	const fadeUp = (delay: number) => ({
		initial: reduceMotion ? false : { opacity: 0, y: 24 },
		animate: { opacity: 1, y: 0 },
		transition: { delay, duration: 0.9, ease: "easeOut" as const },
	});

	return (
		<section className="relative isolate overflow-hidden">
			{/* ── 刊头 Masthead ─────────────────────────────── */}
			<div className="memory-shell pt-8 sm:pt-10">
				<div className="flex items-center justify-between gap-4 border-t-4 border-ink pt-3 text-micro font-medium tracking-[0.35em] uppercase dark:border-paper">
					<span>Vol. {loveDays} — {birthday ? "Birthday Issue" : christmas ? "Christmas Issue" : `${seasonEn} Issue`}</span>
					<span className="hidden md:inline">A magazine for two</span>
					<span className="font-mono tracking-[0.2em]">No. {loveDays}</span>
				</div>
				<motion.div {...fadeUp(0)} className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 pt-5 pb-6">
					<p className="font-serif text-[clamp(2.8rem,8vw,6rem)] leading-none font-light tracking-[0.12em]">
						我们的情书
					</p>
					<div className="pb-1 text-right">
						<p aria-hidden className="text-outline-ink font-serif text-[clamp(1.5rem,3.5vw,2.6rem)] leading-none font-light tracking-[0.3em] uppercase">
							Our Days
						</p>
						<p className="mt-2 text-micro tracking-[0.4em] text-muted-foreground uppercase">
							{birthday ? "生日特刊" : christmas ? "圣诞特刊" : "把普通日子过成封面"}
						</p>
					</div>
				</motion.div>
				<div aria-hidden className="rule-double text-ink dark:text-paper" />
			</div>

			{/* ── 全幅出血照片 Cover photo ──────────────────── */}
			<div className="relative h-[46vh] min-h-[21rem] w-full">
				{settings.heroImageUrl ? (
					<Image
						alt={settings.heroTitle}
						className="animate-ken-burns h-full w-full object-cover"
						fill
						sizes="100vw"
						src={settings.heroImageUrl}
						unoptimized
					/>
				) : (
					/* eslint-disable-next-line @next/next/no-img-element */
					<img
						alt={settings.heroTitle}
						className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
						fetchPriority="high"
						src={FALLBACK_HERO_IMAGE}
					/>
				)}
				<div className="hero-aurora pointer-events-none absolute inset-0 opacity-60 mix-blend-screen" />
				{/* 顶部压暗托住 cover lines；底部融进纸面，墨色大标题压图仍完整可读 */}
				<div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.45),transparent_38%,transparent_62%,var(--background)_98%)]" />

				{/* Cover lines：左上 */}
				<motion.div {...fadeUp(0.15)} className="memory-shell absolute inset-x-0 top-0 pt-8 text-white">
					<p className="flex items-center gap-3 text-micro font-medium tracking-[0.4em] uppercase">
						<span className="h-[3px] w-10 bg-white" aria-hidden />
						Cover Story — {birthday ? "生日特刊" : `${seasonEn} Issue`}
					</p>
					<p className="mt-4 font-serif text-3xl font-light tracking-[0.15em] sm:text-4xl">
						{settings.coupleNames}
					</p>
					<p className="mt-3 inline-flex items-center gap-2 border-y border-white/40 py-1.5 text-caption tracking-[0.25em] text-white/90">
						<SeasonIcon className="size-3.5" />
						{seasonGreeting}
					</p>
				</motion.div>

				{/* 右侧竖排诗句 */}
				<p aria-hidden className="writing-vertical absolute top-8 right-6 hidden font-serif text-base text-white/85 md:block lg:right-10">
					愿我如星君如月，夜夜流光相皎洁
				</p>
			</div>

			{/* ── 主标题：跨栏压住照片下沿，墨色字 + 纸色光晕，
			    照片底部已渐变融进纸面，上下两半都完整可读。 */}
			<div className="memory-shell">
				<h1 className="relative -mt-[0.58em] font-serif text-[clamp(3.25rem,9vw,7.5rem)] leading-[1.02] font-light tracking-[0.04em] text-ink [text-shadow:0_0_28px_var(--background),0_2px_10px_var(--background)] dark:text-paper">
					{settings.heroTitle}
				</h1>

				{/* 副题 + 入口：不对称右移 */}
				<motion.div {...fadeUp(0.25)} className="mt-8 grid items-end gap-8 lg:ml-[12%] lg:grid-cols-[1fr_auto]">
					<p className="max-w-xl border-l-[3px] border-rose-deep pl-5 font-serif text-lg leading-relaxed text-foreground/85 sm:text-xl">
						{settings.heroSubtitle}
					</p>
					<div className="flex flex-wrap items-center gap-4">
						<Link
							className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-none bg-ink px-7 text-xs font-semibold tracking-[0.3em] text-paper uppercase hover:bg-rose-deep dark:bg-paper dark:text-ink dark:hover:bg-rose-light")}
							href="/photos"
						>
							<Images className="size-4" />
							看相册
						</Link>
						<Link
							className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 rounded-none border-ink/70 px-7 text-xs font-semibold tracking-[0.3em] uppercase hover:bg-ink hover:text-paper dark:border-paper/60 dark:hover:bg-paper dark:hover:text-ink")}
							href="/letters"
						>
							打开情书
							<ArrowRight className="size-4" />
						</Link>
						<HeartBurst />
					</div>
				</motion.div>

				{/* ── 数据栏 The Ledger ───────────────────────── */}
				<div className="mt-14 grid divide-y divide-ink/15 border-t-4 border-ink dark:divide-paper/15 dark:border-paper lg:grid-cols-[1.5fr_1fr_1fr] lg:divide-x lg:divide-y-0">
					{/* 天数：超大数字，点击进后台（保留原 admin 入口逻辑） */}
					<AdminDaysCell loveDays={loveDays} />
					<div className="py-8 lg:px-8 lg:py-10">
						<p className="flex items-baseline gap-3 text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
							<span className="font-mono text-rose-deep">02</span> The Season · 季节问候
						</p>
						<SeasonIcon className="mt-6 size-6 stroke-[1.25] text-rose-deep" />
						<p className="mt-4 font-serif text-2xl leading-snug font-light">
							{seasonGreeting}
						</p>
						<p className="mt-3 text-micro tracking-[0.3em] text-muted-foreground uppercase">
							{seasonEn} — {birthday ? "Happy Birthday" : "With Love"}
						</p>
					</div>
					<div className="py-8 lg:py-10 lg:pl-8">
						<p className="flex items-baseline gap-3 text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
							<span className="font-mono text-rose-deep">03</span> The Couple · 情侣名
						</p>
						<p className="mt-6 font-serif text-3xl leading-snug font-light tracking-[0.1em]">
							{settings.coupleNames}
						</p>
						<p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
							{settings.heroSubtitle}
						</p>
					</div>
				</div>

				<div className="flex items-center justify-between border-t border-ink/20 py-4 text-micro tracking-[0.35em] text-muted-foreground uppercase dark:border-paper/20">
					<span className="inline-flex items-center gap-2">
						向下慢慢看
						<ChevronDown className="size-3.5 animate-bounce" />
					</span>
					<span className="hidden sm:inline">Our Days — Page 01</span>
				</div>
			</div>

			{/* 季节粒子（冬雪）覆在整版之上 */}
			<FallingPetals className="pointer-events-none absolute inset-0 h-full w-full" />
		</section>
	);
}

/** 恋爱天数格：数字本身就是 admin 入口（已登录进 /admin，未登录先登录）。 */
function AdminDaysCell({ loveDays }: { loveDays: number }) {
	const { data: session } = authClient.useSession();
	const adminHref = session?.user ? "/admin" : "/login?callbackURL=/admin";

	return (
		<Link className="group block py-8 lg:py-10 lg:pr-8" href={adminHref}>
			<p className="flex items-baseline gap-3 text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
				<span className="font-mono text-rose-deep">01</span>
				我们已经一起走过
				<Heart className="animate-heartbeat size-3.5 self-center text-rose-deep" fill="currentColor" />
			</p>
			<p className="mt-2 font-serif text-[clamp(5rem,12vw,9rem)] leading-[0.95] font-light tracking-tight transition-colors duration-300 group-hover:text-rose-deep">
				<AnimatedNumber value={loveDays} />
			</p>
			<p className="mt-3 flex items-center gap-3 text-micro font-medium tracking-[0.35em] text-muted-foreground uppercase">
				Days
				<span className="h-px w-10 bg-ink/30 transition-all duration-300 group-hover:w-16 group-hover:bg-rose-deep dark:bg-paper/30" aria-hidden />
				<span className="inline-flex items-center gap-1.5 transition-colors group-hover:text-rose-deep">
					Enter Backstage
					<ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
				</span>
			</p>
		</Link>
	);
}

