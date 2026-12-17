"use client";

import { useMemo } from "react";
import { CalendarHeart } from "lucide-react";

import type { MemoryAnniversary } from "@/lib/content";
import { getNextAnniversary } from "@/lib/content";
import { useBirthdayMode } from "@/lib/birthday";
import {
	daysUntilDate,
	formatAnniversaryDisplayDate,
	formatDisplayDate,
	getAnniversaryTypeLabel,
	isLunarAnniversaryType,
} from "@/lib/date";

export function NextAnniversary({
	anniversaries,
}: {
	anniversaries: MemoryAnniversary[];
}) {
	const next = useMemo(() => getNextAnniversary(anniversaries), [anniversaries]);
	const birthday = useBirthdayMode();

	if (!next) {
		return (
			<div className="h-full rounded-xl border border-border/60 bg-card p-6">
				<p className="text-xs tracking-wider text-muted-foreground">还没有设置纪念日。</p>
			</div>
		);
	}

	const daysLeft = daysUntilDate(next.nextDate) ?? 0;
	const showOriginalDate = isLunarAnniversaryType(next.item.type);

	return (
		<div className="group h-full rounded-xl border border-border/60 bg-card p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-rose-soft">
			<div className="flex items-start gap-4">
				<div className="relative grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-primary transition duration-300 group-hover:scale-110">
					<span className="absolute inset-0 animate-ping rounded-md bg-primary/15 [animation-duration:2.6s]" />
					<CalendarHeart className="relative size-5" />
				</div>
				<div className="min-w-0 space-y-2">
					<p className="text-micro uppercase tracking-widest font-semibold text-muted-foreground/80">下一个纪念日</p>
					<h3 className="text-lg font-semibold tracking-tight text-foreground">{next.item.title}</h3>
					<p className="text-xs text-muted-foreground font-medium">
						{birthday ? (
							<>今天就是这一天，生日快乐 🎂</>
						) : (
							<>
								{formatDisplayDate(next.nextDate)}，还有 <span className="text-sm font-bold text-primary tabular-nums">{daysLeft}</span> 天
							</>
						)}
					</p>
					{showOriginalDate ? (
						<p className="text-micro text-muted-foreground/70">
							{formatAnniversaryDisplayDate(next.item.date, next.item.type)} · {getAnniversaryTypeLabel(next.item.type)}
						</p>
					) : null}
					{next.item.description ? (
						<p className="text-xs leading-relaxed text-muted-foreground/95 pt-1">
							{next.item.description}
						</p>
					) : null}
				</div>
			</div>
		</div>
	);
}
