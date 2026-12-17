"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin, MoonStar, Sparkles } from "lucide-react";

import { MusicBox } from "@/components/effects/music-box";
import { Starfield } from "@/components/effects/starfield";
import { getNextAnniversary, type MemoryAnniversary, type MemoryPhoto } from "@/lib/content";

const POEMS = [
	{ line: "愿我如星君如月，夜夜流光相皎洁。", from: "范成大《车遥遥篇》" },
	{ line: "两情若是久长时，又岂在朝朝暮暮。", from: "秦观《鹊桥仙》" },
	{ line: "山有木兮木有枝，心悦君兮君不知。", from: "《越人歌》" },
	{ line: "玲珑骰子安红豆，入骨相思知不知。", from: "温庭筠《南歌子》" },
	{ line: "金风玉露一相逢，便胜却人间无数。", from: "秦观《鹊桥仙》" },
	{ line: "愿得一心人，白头不相离。", from: "卓文君《白头吟》" },
	{ line: "身无彩凤双飞翼，心有灵犀一点通。", from: "李商隐《无题》" },
	{ line: "此情无计可消除，才下眉头，却上心头。", from: "李清照《一剪梅》" },
];

const POLAROID_SPOTS = [
	{ left: "2%", top: "6%", rotate: -7, width: 208, duration: 7 },
	{ left: "21%", top: "38%", rotate: 5, width: 232, duration: 8.5 },
	{ left: "42%", top: "2%", rotate: -3, width: 196, duration: 6.5 },
	{ left: "59%", top: "34%", rotate: 7, width: 226, duration: 9 },
	{ left: "78%", top: "4%", rotate: -6, width: 204, duration: 7.6 },
	{ left: "86%", top: "48%", rotate: 4, width: 176, duration: 8.2 },
];

function moonPhase(now = new Date()) {
	const synodic = 29.53058867;
	const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
	const age = (((now.getTime() - knownNewMoon) / 86_400_000) % synodic + synodic) % synodic;
	const fraction = age / synodic;
	const illumination = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);
	const names = ["新月", "娥眉月", "上弦月", "盈凸月", "满月", "亏凸月", "下弦月", "残月"];
	const name = names[Math.floor(((fraction + 1 / 16) % 1) * 8)];
	return { fraction, illumination, name };
}

function Polaroid({ photo, index }: { photo: MemoryPhoto; index: number }) {
	const spot = POLAROID_SPOTS[index % POLAROID_SPOTS.length];
	const reduceMotion = useReducedMotion();
	const url = photo.thumbnailUrl ?? photo.url;
	return (
		<motion.figure
			animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
			className="group absolute cursor-pointer rounded-sm bg-[#fffdf8] p-2.5 pb-3 shadow-[0_24px_50px_-18px_rgba(0,0,0,0.75)] transition-shadow hover:z-30 hover:shadow-[0_30px_70px_-16px_rgba(232,165,178,0.55)]"
			initial={{ opacity: 0, y: 40, rotate: spot.rotate * 2 }}
			style={{ left: spot.left, top: spot.top, width: spot.width, rotate: spot.rotate }}
			transition={{
				y: { duration: spot.duration, repeat: Infinity, ease: "easeInOut", delay: index * 0.7 },
				opacity: { duration: 0.9, delay: index * 0.14 },
			}}
			viewport={{ once: true, margin: "-80px" }}
			whileHover={{ scale: 1.07, rotate: 0 }}
			whileInView={{ opacity: 1 }}
		>
			<div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-rose-200 via-amber-100 to-indigo-300">
				{url ? (
					<Image
						alt={photo.title}
						className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
						fill
						sizes="240px"
						src={url}
						unoptimized
					/>
				) : (
					<div className="grid h-full place-items-center px-4 text-center text-sm font-medium text-indigo-950/70">
						{photo.title}
					</div>
				)}
			</div>
			<figcaption className="flex items-center justify-between gap-2 px-1 pt-2.5 text-[11px] text-stone-600">
				<span className="truncate font-medium">{photo.title}</span>
				{photo.location ? (
					<span className="inline-flex shrink-0 items-center gap-0.5 text-stone-400">
						<MapPin className="size-3" />
						{photo.location}
					</span>
				) : null}
			</figcaption>
		</motion.figure>
	);
}

function Countdown({ anniversaries }: { anniversaries: MemoryAnniversary[] }) {
	const next = useMemo(() => getNextAnniversary(anniversaries), [anniversaries]);
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 1000);
		return () => window.clearInterval(timer);
	}, []);

	if (!next) return null;
	const diff = Math.max(0, next.nextDate.getTime() - now);
	const parts = [
		{ value: Math.floor(diff / 86_400_000), label: "天" },
		{ value: Math.floor(diff / 3_600_000) % 24, label: "时" },
		{ value: Math.floor(diff / 60_000) % 60, label: "分" },
		{ value: Math.floor(diff / 1000) % 60, label: "秒" },
	];

	return (
		<div>
			<p className="text-[11px] uppercase tracking-[0.28em] text-rose-200/80">
				距离「{next.item.title}」
			</p>
			<div className="mt-4 flex items-start gap-2.5">
				{parts.map((part) => (
					<div className="text-center" key={part.label}>
						<div className="relative grid h-16 w-14 place-items-center overflow-hidden rounded-lg border border-white/15 bg-white/10 shadow-inner backdrop-blur">
							<AnimatePresence mode="popLayout">
								<motion.span
									animate={{ y: 0, opacity: 1 }}
									className="text-2xl font-light tabular-nums text-white"
									exit={{ y: -14, opacity: 0 }}
									initial={{ y: 14, opacity: 0 }}
									key={part.value}
									transition={{ duration: 0.35, ease: "easeOut" }}
								>
									{String(part.value).padStart(2, "0")}
								</motion.span>
							</AnimatePresence>
							<span className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
						</div>
						<p className="mt-1.5 text-[10px] tracking-[0.3em] text-white/50">{part.label}</p>
					</div>
				))}
			</div>
			<p className="mt-3 text-xs leading-relaxed text-white/60">
				每一秒都在靠近那个重要的日子。
			</p>
		</div>
	);
}

function NightHills() {
	return (
		<svg
			aria-hidden="true"
			className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full sm:h-56"
			preserveAspectRatio="none"
			viewBox="0 0 1440 240"
		>
			<defs>
				<linearGradient id="hill-back" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stopColor="#2b2a55" />
					<stop offset="100%" stopColor="#171633" />
				</linearGradient>
				<linearGradient id="hill-front" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stopColor="#1d1b3d" />
					<stop offset="100%" stopColor="#0d0c22" />
				</linearGradient>
			</defs>
			<path
				d="M0 150 L180 84 L340 132 L520 62 L700 122 L900 54 L1080 118 L1260 70 L1440 128 L1440 240 L0 240 Z"
				fill="url(#hill-back)"
				opacity="0.75"
			/>
			<path
				d="M0 196 C220 150 420 186 660 162 C900 138 1120 182 1440 156 L1440 240 L0 240 Z"
				fill="url(#hill-front)"
			/>
			{/* Pine trees */}
			{[90, 150, 1180, 1260, 1340].map((x, i) => (
				<g fill="#0a0920" key={x} transform={`translate(${x} ${168 + (i % 2) * 14})`}>
					<path d="M0 -52 L16 -18 L8 -18 L20 8 L-20 8 L-8 -18 L-16 -18 Z" />
					<rect height="12" width="5" x="-2.5" y="8" />
				</g>
			))}
			{/* Couple and two cats, watching the sky */}
			<g fill="#08071a" transform="translate(700 176)">
				<circle cx="-16" cy="-34" r="11" />
				<circle cx="10" cy="-30" r="10" />
				<path d="M-34 14 C-34 -16 -24 -26 -14 -26 C-4 -26 2 -20 6 -14 C12 -22 24 -20 28 -8 C32 2 34 8 36 14 Z" />
				<g transform="translate(-58 2)">
					<circle cx="0" cy="-9" r="6" />
					<path d="M-5 -14 L-3 -20 L0 -15 L3 -20 L5 -14 C9 -8 9 4 12 10 L-10 10 C-8 2 -8 -8 -5 -14 Z" />
				</g>
				<g transform="translate(58 4) scale(0.85)">
					<circle cx="0" cy="-9" r="6" />
					<path d="M-5 -14 L-3 -20 L0 -15 L3 -20 L5 -14 C9 -8 9 4 12 10 L-10 10 C-8 2 -8 -8 -5 -14 Z" />
				</g>
			</g>
			{/* String lights between two pines */}
			<path d="M150 128 Q320 168 500 138" fill="none" stroke="rgba(255,220,170,0.35)" strokeWidth="1.5" />
			{[190, 240, 292, 344, 396, 448].map((x, i) => (
				<circle
					className="animate-pulse"
					cx={x}
					cy={140 + Math.sin((i / 5) * Math.PI) * 14}
					fill="#ffd9a0"
					key={x}
					r="3"
					style={{ animationDelay: `${i * 0.35}s` }}
				/>
			))}
		</svg>
	);
}

export function Starlight({
	photos,
	anniversaries,
	loveDays,
	coupleNames,
}: {
	photos: MemoryPhoto[];
	anniversaries: MemoryAnniversary[];
	loveDays: number;
	coupleNames: string;
}) {
	const [poemIndex, setPoemIndex] = useState(() => {
		const day = Math.floor(Date.now() / 86_400_000);
		return day % POEMS.length;
	});
	const moon = useMemo(() => moonPhase(), []);
	const visiblePhotos = photos.slice(0, 6);

	useEffect(() => {
		const timer = window.setInterval(
			() => setPoemIndex((index) => (index + 1) % POEMS.length),
			9000
		);
		return () => window.clearInterval(timer);
	}, []);

	return (
		<section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#0b1026_0%,#1b1e45_38%,#3a2a55_68%,#6b3a5b_88%,#8a4a5e_100%)] text-white">
			<div className="hero-aurora absolute inset-0 opacity-70" />
			<Starfield className="absolute inset-0 h-full w-full" />
			<NightHills />

			<div className="memory-shell relative pb-56 pt-20 sm:pb-64 sm:pt-24">
				<div className="mx-auto max-w-2xl text-center">
					<p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.34em] text-rose-200/85">
						<Sparkles className="size-3.5" />
						Starlight
						<Sparkles className="size-3.5" />
					</p>
					<h2 className="mt-5 text-3xl font-light leading-snug tracking-tight sm:text-4xl">
						把星星摘下来，
						<br className="sm:hidden" />
						放在我们的照片旁边
					</h2>
					<p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/65">
						{coupleNames}已经一起走过 {loveDays.toLocaleString("zh-CN")} 天。
						流星划过的时候，记得许个愿——愿望里要有彼此。
					</p>
				</div>

				{/* Floating polaroids among the stars */}
				<div className="relative mx-auto mt-6 hidden h-[560px] max-w-5xl md:block">
					{visiblePhotos.map((photo, index) => (
						<Polaroid index={index} key={photo.id} photo={photo} />
					))}
				</div>
				<div className="-mx-6 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:hidden">
					{visiblePhotos.map((photo, index) => {
						const url = photo.thumbnailUrl ?? photo.url;
						return (
							<figure
								className="w-52 shrink-0 snap-center rounded-sm bg-[#fffdf8] p-2.5 pb-3 shadow-2xl"
								key={photo.id}
								style={{ rotate: `${index % 2 === 0 ? -3 : 3}deg` }}
							>
								<div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-rose-200 via-amber-100 to-indigo-300">
									{url ? (
										<Image alt={photo.title} className="h-full w-full object-cover" fill sizes="208px" src={url} unoptimized />
									) : null}
								</div>
								<figcaption className="truncate px-1 pt-2.5 text-[11px] font-medium text-stone-600">
									{photo.title}
								</figcaption>
							</figure>
						);
					})}
				</div>

				<div className="mx-auto mt-10 grid max-w-5xl gap-5 lg:grid-cols-3">
					{/* Daily poem */}
					<div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md">
						<p className="text-[11px] uppercase tracking-[0.28em] text-rose-200/80">今日情诗</p>
						<div className="mt-5 min-h-24">
							<AnimatePresence mode="wait">
								<motion.blockquote
									animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
									exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
									initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
									key={poemIndex}
									transition={{ duration: 0.8, ease: "easeOut" }}
								>
									<p className="text-lg font-light leading-relaxed tracking-wide">
										{POEMS[poemIndex].line}
									</p>
									<footer className="mt-3 text-xs text-white/50">—— {POEMS[poemIndex].from}</footer>
								</motion.blockquote>
							</AnimatePresence>
						</div>
						<div className="mt-2 flex gap-1.5">
							{POEMS.map((poem, index) => (
								<button
									aria-label={`第 ${index + 1} 首`}
									className={`h-1 rounded-full transition-all duration-500 ${
										index === poemIndex ? "w-6 bg-rose-300" : "w-2 bg-white/25 hover:bg-white/45"
									}`}
									key={poem.line}
									onClick={() => setPoemIndex(index)}
									type="button"
								/>
							))}
						</div>
					</div>

					{/* Tonight's moon + music box */}
					<div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md">
						<p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28em] text-rose-200/80">
							<MoonStar className="size-3.5" />
							今晚的月亮
						</p>
						<div className="mt-5 flex items-center gap-5">
							<div className="relative size-20 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_38%_36%,#fffdf4,#f3e5c3_55%,#d9c49a)] shadow-[0_0_44px_rgba(255,236,190,0.55)]">
								<div
									className="absolute inset-0 rounded-full bg-[#23204a]/90 transition-transform duration-1000"
									style={{
										transform: `translateX(${(moon.fraction <= 0.5 ? moon.fraction * 2 : (moon.fraction - 0.5) * 2 - 1) * 105}%)`,
										opacity: moon.illumination > 92 ? 0 : 1,
									}}
								/>
							</div>
							<div>
								<p className="text-xl font-light">{moon.name}</p>
								<p className="mt-1 text-xs leading-relaxed text-white/60">
									月光 {moon.illumination}%。不管在哪，
									<br />
									我们看的是同一个月亮。
								</p>
							</div>
						</div>
						<div className="mt-6">
							<MusicBox />
						</div>
					</div>

					{/* Live countdown */}
					<div className="rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md">
						<Countdown anniversaries={anniversaries} />
					</div>
				</div>
			</div>
		</section>
	);
}
