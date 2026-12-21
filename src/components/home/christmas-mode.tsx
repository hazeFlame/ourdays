"use client";

import { Sparkles, TreePine } from "lucide-react";

import { useChristmasMode } from "@/lib/christmas";

/**
 * Hidden until Dec 25 (Asia/Shanghai). Renders nothing before then,
 * so the surprise never leaks into the page. Preview: ?christmas=preview
 * Exits automatically at midnight into Dec 26.
 */
export function ChristmasMode() {
	const active = useChristmasMode();
	if (!active) return null;

	return (
		<section className="relative overflow-hidden bg-night-900 text-white">
			{/* Snowy cabin under the stars (Pexels, free license) */}
			<img
				alt=""
				aria-hidden
				className="absolute inset-0 h-full w-full object-cover opacity-45"
				src="https://images.pexels.com/photos/30972912/pexels-photo-30972912.jpeg?auto=compress&cs=tinysrgb&w=1920"
			/>
			<div
				aria-hidden
				className="absolute inset-0 bg-gradient-to-b from-night-900/80 via-night-900/40 to-night-900/90"
			/>
			<div className="memory-shell relative flex flex-col items-center gap-6 py-24 text-center">
				<p className="flex items-center gap-2 text-micro font-medium tracking-[0.35em] text-gold-soft uppercase">
					<TreePine className="size-4" /> Merry Christmas
				</p>
				<h2 className="font-serif text-4xl font-light tracking-wide sm:text-6xl">
					圣诞快乐
				</h2>
				<p className="max-w-md text-sm leading-relaxed text-white/80">
					今晚的雪是为你下的，星星也排好了队。
					愿这一年的所有好运，都在今晚一起敲门。
				</p>
				<p className="flex items-center gap-2 text-micro tracking-[0.3em] text-white/60 uppercase">
					<Sparkles className="size-3.5 text-gold" />
					雪花里混了金色星光，送一颗心试试
					<Sparkles className="size-3.5 text-gold" />
				</p>
				<p className="text-micro text-white/40">氛围照片来自 Pexels</p>
			</div>
		</section>
	);
}
