"use client";

import { useState } from "react";
import { Loader2, SendHorizonal } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import type { LetterComment } from "@/lib/content";
import { formatDisplayDateTime } from "@/lib/date";

/**
 * Comments arrive with the letter (server-rendered or from the paginated
 * /api/letters response), so mounting never triggers a request of its own.
 *
 * 版式：专栏文末的「读者来信」栏 —— 细线分隔、无盒子、小字排印。
 */
export function LetterComments({
	letterId,
	initialComments = [],
}: {
	letterId: string;
	initialComments?: LetterComment[];
}) {
	const [comments, setComments] = useState<LetterComment[]>(initialComments);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [content, setContent] = useState("");
	const [error, setError] = useState<string | null>(null);

	const { data: session } = authClient.useSession();
	const user = session?.user;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!content.trim()) return;

		setIsSubmitting(true);
		setError(null);

		const finalAuthor = user ? (user.name || "登录用户") : "调皮的游客";

		try {
			const res = await fetch(`/api/letters/${letterId}/comments`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					author: finalAuthor,
					content: content.trim(),
				}),
			});

			if (!res.ok) {
				const errData = await res.json().catch(() => ({})) as { error?: string };
				throw new Error(errData.error || "提交留言失败");
			}

			const newComment = await res.json() as LetterComment;
			setComments((prev) => [...prev, newComment]);
			setContent("");
		} catch (err: unknown) {
			setError(
				err instanceof Error && err.message
					? err.message
					: "提交留言失败，请重试。"
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<section className="mt-10 border-t border-foreground/60 pt-5 dark:border-paper/40">
			<div className="flex items-baseline justify-between gap-4">
				<h4 className="text-micro font-semibold tracking-[0.4em] text-foreground uppercase">
					读者来信
					<span className="ml-3 font-normal text-muted-foreground">
						Comments
					</span>
				</h4>
				<p className="font-mono text-caption text-muted-foreground tabular-nums">
					{String(comments.length).padStart(2, "0")} 则
				</p>
			</div>

			{/* Comments List：细线分隔的小字栏 */}
			{comments.length > 0 ? (
				<div className="mt-2 max-h-[260px] divide-y divide-border/70 overflow-y-auto pr-1">
					{comments.map((comment) => (
						<div
							key={comment.id}
							className="grid gap-1 py-3.5 animate-in fade-in duration-200 sm:grid-cols-[9rem_1fr] sm:gap-5"
						>
							<div>
								<p className="text-caption font-semibold tracking-wide text-foreground/85">
									{comment.author}
								</p>
								<p className="mt-0.5 text-micro text-muted-foreground/60">
									{formatDisplayDateTime(comment.createdAt)}
								</p>
							</div>
							<p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
								{comment.content}
							</p>
						</div>
					))}
				</div>
			) : (
				<p className="mt-3 font-serif text-sm text-muted-foreground/80 italic">
					还没有来信，第一句祝福留给你。
				</p>
			)}

			{/* Post Comment Form：下划线输入 + 文字按钮 */}
			<form
				onSubmit={handleSubmit}
				className="mt-4 border-t border-border/70 pt-4"
			>
				<label
					className="text-micro tracking-[0.35em] text-muted-foreground uppercase"
					htmlFor={`comment-${letterId}`}
				>
					留一句祝福
				</label>
				<div className="mt-2 flex items-end gap-4">
					<textarea
						id={`comment-${letterId}`}
						placeholder="为你写诗..."
						value={content}
						onChange={(e) => setContent(e.target.value)}
						required
						maxLength={500}
						rows={1}
						className="max-h-[72px] min-h-9 flex-1 resize-none border-0 border-b border-foreground/30 bg-transparent px-0 py-1.5 font-serif text-[0.95rem] outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-rose"
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.shiftKey) {
								e.preventDefault();
								handleSubmit(e);
							}
						}}
					/>
					<button
						type="submit"
						disabled={isSubmitting || !content.trim()}
						className="flex shrink-0 items-center gap-2 border border-foreground px-4 py-2 text-caption tracking-[0.35em] transition duration-300 hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-35 dark:border-paper/60 dark:hover:bg-paper dark:hover:text-ink"
					>
						{isSubmitting ? (
							<Loader2 className="size-3.5 animate-spin" />
						) : (
							<SendHorizonal className="size-3.5" />
						)}
						寄出
					</button>
				</div>
				<p className="mt-1.5 text-right font-mono text-micro text-muted-foreground/60 tabular-nums">
					{content.length} / 500
				</p>
				{error && (
					<p className="mt-2.5 border-l-2 border-destructive pl-3 text-caption text-destructive animate-in fade-in duration-150">
						{error}
					</p>
				)}
			</form>
		</section>
	);
}
