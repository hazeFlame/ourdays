"use client";

import { Cake, Heart, MailOpen } from "lucide-react";

import { GlassPanel } from "@/components/brand";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { useBirthdayMode } from "@/lib/birthday";
import { BIRTHDAY_LETTER } from "@/lib/birthday-letter";

/**
 * Hidden until Dec 19 (Asia/Shanghai). Renders nothing before then,
 * so the surprise never leaks into the page. Preview: ?birthday=preview
 */
export function BirthdayMode() {
	const active = useBirthdayMode();
	if (!active) return null;

	return (
		<section className="relative overflow-hidden bg-gradient-to-b from-night-900 via-night-800 to-night-700 text-white">
			<div className="memory-shell relative flex flex-col items-center gap-6 py-20 text-center">
				<p className="flex items-center gap-2 text-micro font-medium tracking-[0.35em] text-rose-soft uppercase">
					<Cake className="size-4" /> Happy Birthday
				</p>
				<h2 className="font-serif text-4xl font-light tracking-wide sm:text-6xl">
					生日快乐
				</h2>
				<p className="max-w-md text-sm leading-relaxed text-white/75">
					今天的星星、雪花和爱心，都是为你准备的。有一封信，等你亲手打开。
				</p>
				<Dialog>
					<DialogTrigger className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-rose-light to-rose px-6 py-3 text-sm font-medium tracking-wider text-white shadow-rose-soft transition hover:scale-[1.03] active:scale-95">
						<MailOpen className="size-4 transition group-hover:-rotate-6" />
						打开生日信
					</DialogTrigger>
					<DialogContent className="border-rose/20 bg-paper dark:bg-card">
						<DialogHeader>
							<DialogTitle className="flex items-center gap-2 text-2xl">
								<Heart className="animate-heartbeat size-5 text-rose" fill="currentColor" />
								{BIRTHDAY_LETTER.title}
							</DialogTitle>
							<DialogDescription>写给今天的你</DialogDescription>
						</DialogHeader>
						<GlassPanel tone="light" className="space-y-4 border-rose/15 bg-rose/5 p-6">
							{BIRTHDAY_LETTER.paragraphs.map((paragraph) => (
								<p key={paragraph} className="font-serif text-[15px] leading-loose text-foreground/90">
									{paragraph}
								</p>
							))}
							<p className="pt-2 text-right font-hand text-base text-rose">
								{BIRTHDAY_LETTER.signoff}
							</p>
						</GlassPanel>
					</DialogContent>
				</Dialog>
			</div>
		</section>
	);
}
