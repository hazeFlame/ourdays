"use client";

import type { CSSProperties, MouseEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import {
	motion,
	useMotionValue,
	useReducedMotion,
	useSpring,
	useTransform,
} from "framer-motion";
import { ArrowRight, ChevronDown, Flower2, Heart, Images, Leaf, Snowflake, Sun } from "lucide-react";

import { AnimatedNumber } from "@/components/effects/animated-number";
import { currentSeason, FallingPetals } from "@/components/effects/falling-petals";
import { HeartBurst } from "@/components/effects/heart-burst";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/lib/content";
import { useBirthdayMode } from "@/lib/birthday";

export function HomeHero({
	loveDays,
	settings,
}: {
	loveDays: number;
	settings: SiteSettings;
}) {
	const { data: session } = authClient.useSession();
	const adminHref = session?.user ? "/admin" : "/login?callbackURL=/admin";
	const reduceMotion = useReducedMotion();
	const season = currentSeason();
	const SeasonIcon = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake }[season];
	const birthday = useBirthdayMode();
	const seasonGreeting = birthday ? "生日快乐，今天整片星空都是你的" : {
		spring: "春天快乐，花开的时候想起你",
		summer: "夏天快乐，萤火虫替我陪你",
		autumn: "秋天快乐，落叶都是信",
		winter: "冬天快乐，下雪的时候最想抱你",
	}[season];

	// Gentle mouse parallax: the decorative cards drift at different depths.
	const pointerX = useMotionValue(0);
	const pointerY = useMotionValue(0);
	const springX = useSpring(pointerX, { stiffness: 60, damping: 18, mass: 0.6 });
	const springY = useSpring(pointerY, { stiffness: 60, damping: 18, mass: 0.6 });
	const cardBackX = useTransform(springX, (v) => v * -18);
	const cardBackY = useTransform(springY, (v) => v * -12);
	const cardMidX = useTransform(springX, (v) => v * 14);
	const cardMidY = useTransform(springY, (v) => v * 10);
	const cardFrontX = useTransform(springX, (v) => v * 7);
	const cardFrontY = useTransform(springY, (v) => v * 5);

	const onMouseMove = (event: MouseEvent<HTMLElement>) => {
		if (reduceMotion) return;
		const rect = event.currentTarget.getBoundingClientRect();
		pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
		pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
	};

	return (
		<section className="relative isolate overflow-hidden" onMouseMove={onMouseMove}>
			<div className="absolute inset-0 -z-10">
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
					<div className="h-full w-full bg-[radial-gradient(circle_at_20%_20%,rgba(197,168,128,0.12)_0,transparent_45%),linear-gradient(135deg,var(--background)_0%,#FAF9F6_40%,#F5F5F3_100%)] dark:bg-[radial-gradient(circle_at_20%_20%,rgba(214,195,169,0.08)_0,transparent_40%),linear-gradient(135deg,#0C0A09_0%,#151311_100%)]" />
				)}
				<div className="hero-aurora absolute inset-0" />
				<div className="absolute inset-0 bg-background/50 backdrop-blur-[1px]" />
			</div>
			<FallingPetals className="absolute inset-0 h-full w-full" />

			{/* Magazine masthead rule */}
			<div className="memory-shell relative flex items-center justify-between gap-4 border-b border-ink/60 pt-8 pb-3 text-micro font-medium tracking-[0.3em] text-muted-foreground uppercase dark:border-paper/30">
				<span>Our Days · 我们的情书</span>
				<span className="hidden sm:inline">A magazine for two</span>
				<span className="font-mono normal-case tracking-normal">No. {loveDays}</span>
			</div>
			<div className="memory-shell relative grid min-h-[calc(100vh-8rem)] items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr]">
				<motion.div
					animate={{ opacity: 1, y: 0 }}
					className="max-w-2xl space-y-8"
					initial={{ opacity: 0, y: 15 }}
					transition={{ duration: 0.8, ease: "easeOut" }}
				>
					<div className="space-y-3">
						<p className="memory-kicker text-shimmer w-fit text-xs font-medium uppercase tracking-[0.3em]">
							{settings.coupleNames}
						</p>
						<p className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-card/60 px-3 py-1 text-caption tracking-wider text-muted-foreground backdrop-blur">
							<SeasonIcon className="size-3.5 text-primary" />
							{seasonGreeting}
						</p>
					</div>
					<div className="space-y-4">
						<h1 className="font-serif text-[clamp(2.75rem,7vw,5.5rem)] font-light leading-[1.08] tracking-wide text-foreground">
							{settings.heroTitle}
						</h1>
						<p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
							{settings.heroSubtitle}
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-4 pt-2">
						<Link className={cn(buttonVariants({ size: "lg" }), "h-10 rounded-md px-5 text-xs font-semibold uppercase tracking-widest")} href="/photos">
							<Images className="size-4" />
							看相册
						</Link>
						<Link
							className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 rounded-md border-border/70 px-5 text-xs font-semibold uppercase tracking-widest hover:bg-muted/40")}
							href="/letters"
						>
							打开情书
							<ArrowRight className="size-4" />
						</Link>
						<HeartBurst />
					</div>
				</motion.div>

				<motion.div
					animate={{ opacity: 1, scale: 1 }}
					className="relative flex min-h-[420px] items-center justify-center"
					initial={{ opacity: 0, scale: 0.98 }}
					transition={{ delay: 0.1, duration: 0.8, ease: "easeOut" }}
				>
					{/* Decorative minimal card 1 */}
					<motion.div className="absolute left-6 top-8" style={{ x: cardBackX, y: cardBackY }}>
						<div
							className="animate-float-slower h-64 w-48 rounded-md border border-border/30 bg-gradient-to-br from-[#EFECE6] to-[#D9D4C7] p-4 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)] dark:from-[#292524] dark:to-[#1C1917] dark:shadow-none"
							style={{ "--float-rotate": "-6deg" } as CSSProperties}
						/>
					</motion.div>
					{/* Decorative minimal card 2 */}
					<motion.div className="absolute right-4 top-16" style={{ x: cardMidX, y: cardMidY }}>
						<div
							className="animate-float-slow h-72 w-52 rounded-md border border-border/30 bg-gradient-to-br from-[#EAE6DF] via-[#DFDCD5] to-[#C8C2B7] p-4 shadow-[0_12px_36px_-15px_rgba(0,0,0,0.12)] dark:from-[#292524] dark:via-[#221F1D] dark:to-[#181615] dark:shadow-none"
							style={{ "--float-rotate": "5deg" } as CSSProperties}
						/>
					</motion.div>

					{/* Main love days tracker card */}
					<motion.div
						className="absolute bottom-6 left-[calc(50%-7rem)]"
						style={{ x: cardFrontX, y: cardFrontY }}
					>
						<Link
							href={adminHref}
							className="group block h-72 w-56 rounded-md border border-border/60 bg-card/95 p-6 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.12)] backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_25px_60px_-15px_rgba(217,108,130,0.28)] dark:shadow-none"
						>
							<div className="flex h-full flex-col justify-between rounded-sm border border-dashed border-border bg-background/30 p-5 transition-colors group-hover:border-primary/30">
								<div className="space-y-4">
									<p className="flex items-center gap-1.5 text-micro font-semibold uppercase tracking-widest text-muted-foreground/80">
										我们已经一起走过
										<Heart className="animate-heartbeat size-3.5 text-rose" fill="currentColor" />
									</p>
									<div className="space-y-0.5">
										<p className="text-6xl font-light tracking-tighter text-primary">
											<AnimatedNumber value={loveDays} />
										</p>
										<p className="text-xs font-medium tracking-wider text-muted-foreground">DAYS</p>
									</div>
								</div>
								<div className="flex items-center justify-between border-t border-border/40 pt-4 text-micro font-medium tracking-wider text-primary/80">
									<span>ENTER BACKSTAGE</span>
									<ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
								</div>
							</div>
						</Link>
					</motion.div>
				</motion.div>
			</div>

			<p aria-hidden className="writing-vertical pointer-events-none absolute top-28 right-6 hidden font-serif text-sm text-muted-foreground/70 lg:block">
				愿我如星君如月，夜夜流光相皎洁
			</p>
			<div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground/60 sm:flex">
				<span className="text-micro tracking-[0.3em]">向下慢慢看</span>
				<ChevronDown className="size-4 animate-bounce" />
			</div>
		</section>
	);
}
