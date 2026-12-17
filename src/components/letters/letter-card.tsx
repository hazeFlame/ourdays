import { Quote } from "lucide-react";

import type { LetterComment, PublicLetter } from "@/lib/content";
import { formatDisplayDateTime } from "@/lib/date";
import { LetterComments } from "./letter-comments";

export function LetterCard({
	letter,
	comments = [],
}: {
	letter: PublicLetter;
	comments?: LetterComment[];
}) {
	return (
		<article className="group relative overflow-hidden rounded-md border border-border/60 bg-card p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_40px_-20px_rgba(217,108,130,0.4)]">
			<span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d96c82]/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
			<div className="flex items-start justify-between gap-4">
				<div className="space-y-1">
					<p className="text-[10px] font-semibold uppercase tracking-widest text-primary/85">
						{letter.visibility === "private" ? "私密情书" : "公开留言"}
					</p>
					<h3 className="text-lg font-semibold tracking-tight text-foreground">{letter.title}</h3>
				</div>
				<Quote className="animate-float-slow size-4.5 shrink-0 text-primary/60 transition group-hover:text-[#d96c82]" />
			</div>
			<p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground/90">
				{letter.content}
			</p>
			<div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
				<span className="font-semibold tracking-wide">{letter.author || letter.createdBy || "我们"}</span>
				<div className="text-[10px] text-muted-foreground/50 text-right">
					记录于 {formatDisplayDateTime(letter.createdAt)}
				</div>
			</div>
			<LetterComments letterId={letter.id} initialComments={comments} />
		</article>
	);
}
