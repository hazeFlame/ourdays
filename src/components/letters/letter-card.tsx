import { Heart } from "lucide-react";

import type { LetterComment, PublicLetter } from "@/lib/content";
import { formatDisplayDate, formatDisplayDateTime } from "@/lib/date";
import { LetterComments } from "./letter-comments";

/**
 * 情书作为杂志专栏文章：无卡片边框，粗线压顶、期号栏、首字下沉、
 * 宋体正文、文末署名。`index` 为全站期号（分页时由 feed 传入），
 * 首页/私密页单独引用时不传，期号栏自动隐藏。
 */
export function LetterCard({
	letter,
	comments = [],
	index,
}: {
	letter: PublicLetter;
	comments?: LetterComment[];
	index?: number;
}) {
	const author = letter.author || letter.createdBy || "我们";
	const writtenDate = letter.writtenAt ?? letter.createdAt;

	return (
		<article className="group border-t-[3px] border-foreground pt-7 sm:pt-9 dark:border-paper/70">
			<div className="grid gap-6 sm:grid-cols-[5.5rem_1fr] sm:gap-8">
				{/* 期号 / 日期小字栏 */}
				<div className="flex items-baseline gap-4 sm:block">
					{typeof index === "number" ? (
						<p className="font-serif text-4xl leading-none font-light text-rose tabular-nums sm:text-5xl">
							{String(index).padStart(2, "0")}
						</p>
					) : null}
					<div className="sm:mt-4">
						<p className="text-micro tracking-[0.35em] text-muted-foreground uppercase">
							{typeof index === "number" ? `第 ${index} 封` : "一封信"}
						</p>
						<p className="mt-1.5 text-caption leading-relaxed text-muted-foreground">
							{formatDisplayDate(writtenDate)}
						</p>
						<p className="mt-1 hidden text-micro tracking-[0.25em] text-muted-foreground/70 uppercase sm:block">
							{letter.visibility === "private"
								? "Private Letter"
								: "Open Letter"}
						</p>
					</div>
				</div>

				<div className="min-w-0">
					<p className="flex items-center gap-3 text-micro tracking-[0.4em] text-rose uppercase">
						<span className="h-px w-8 bg-rose" aria-hidden />
						{letter.visibility === "private" ? "私密情书" : "公开留言"}
					</p>
					<h3 className="mt-4 font-serif text-3xl leading-[1.2] font-medium tracking-wide text-balance transition-colors duration-300 group-hover:text-rose-deep sm:text-4xl dark:group-hover:text-rose-light">
						{letter.title}
					</h3>
					<p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border pb-4 text-caption tracking-[0.2em] text-muted-foreground">
						<span>
							文 / <span className="text-foreground">{author}</span>
						</span>
						<span className="text-micro tracking-[0.15em] text-muted-foreground/70">
							记录于 {formatDisplayDateTime(letter.createdAt)}
						</span>
					</p>

					{/* 正文：宋体大行距，首字下沉 */}
					<p className="mt-7 font-serif text-[1.05rem] leading-[2.05] whitespace-pre-line text-foreground/90 first-letter:float-left first-letter:pt-1.5 first-letter:pr-3 first-letter:font-serif first-letter:text-[3.4rem] first-letter:leading-[0.85] first-letter:font-medium first-letter:text-rose">
						{letter.content}
					</p>

					{/* 文末：结束符 + 手写署名 */}
					<div className="mt-9 flex items-end justify-between gap-6">
						<p
							aria-hidden
							className="flex items-center gap-3 text-micro tracking-[0.5em] text-muted-foreground/70"
						>
							<span className="h-px w-10 bg-border" />
							完
							<Heart className="size-3 fill-rose text-rose" />
							<span className="h-px w-10 bg-border" />
						</p>
						<p className="-rotate-2 text-right">
							<span className="font-hand text-2xl text-foreground/85">
								{author}
							</span>
							<span className="mt-0.5 block text-micro tracking-[0.25em] text-muted-foreground/70">
								{formatDisplayDate(writtenDate)}
							</span>
						</p>
					</div>

					<LetterComments letterId={letter.id} initialComments={comments} />
				</div>
			</div>
		</article>
	);
}
