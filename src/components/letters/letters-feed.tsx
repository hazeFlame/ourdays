"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

import type { LettersPage } from "@/lib/content";
import { cn } from "@/lib/utils";
import { LetterCard } from "./letter-card";

/** Page numbers to show, with "…" gaps: 1 … 4 5 6 … 12 */
function pageWindow(page: number, totalPages: number): (number | "…")[] {
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, index) => index + 1);
	}
	const pages = new Set([1, 2, page - 1, page, page + 1, totalPages - 1, totalPages]);
	const sorted = [...pages]
		.filter((value) => value >= 1 && value <= totalPages)
		.sort((a, b) => a - b);

	const result: (number | "…")[] = [];
	for (const value of sorted) {
		const previous = result[result.length - 1];
		if (typeof previous === "number" && value - previous > 1) {
			result.push("…");
		}
		result.push(value);
	}
	return result;
}

export function LettersFeed({ initialPage }: { initialPage: LettersPage }) {
	const [data, setData] = useState<LettersPage>(initialPage);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const listTopRef = useRef<HTMLDivElement>(null);

	const goToPage = async (nextPage: number) => {
		if (isLoading || nextPage === data.page) return;
		if (nextPage < 1 || nextPage > data.totalPages) return;

		setIsLoading(true);
		setError(null);
		try {
			const res = await fetch(
				`/api/letters?page=${nextPage}&pageSize=${data.pageSize}`
			);
			if (!res.ok) {
				const errData = (await res.json().catch(() => ({}))) as {
					error?: string;
				};
				throw new Error(errData.error || "翻页失败");
			}
			setData((await res.json()) as LettersPage);
			listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
		} catch (err: unknown) {
			setError(
				err instanceof Error && err.message
					? err.message
					: "翻页失败，请重试。"
			);
		} finally {
			setIsLoading(false);
		}
	};

	const firstIndex = (data.page - 1) * data.pageSize + 1;
	const lastIndex = firstIndex + data.items.length - 1;

	return (
		<div ref={listTopRef} className="scroll-mt-24">
			{/* 本期目录栏 */}
			<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-5">
				<p className="font-serif text-sm tracking-[0.35em]">
					本期目录
					<span className="ml-3 font-sans text-micro tracking-[0.3em] text-muted-foreground uppercase">
						In this issue
					</span>
				</p>
				<p className="text-micro tracking-[0.25em] text-muted-foreground">
					{data.items.length > 0
						? `第 ${firstIndex} – ${lastIndex} 封 · 共 ${data.total} 封`
						: `共 ${data.total} 封`}
				</p>
			</div>

			<div
				aria-busy={isLoading}
				className={cn(
					"space-y-16 transition-opacity duration-300 sm:space-y-20",
					isLoading && "pointer-events-none opacity-50"
				)}
			>
				{data.items.length > 0 ? (
					data.items.map(({ letter, comments }, itemIndex) => (
						<LetterCard
							key={`${data.page}-${letter.id}`}
							letter={letter}
							comments={comments}
							index={firstIndex + itemIndex}
						/>
					))
				) : (
					<div className="border-t-[3px] border-foreground py-16 text-center dark:border-paper/70">
						<p className="font-serif text-3xl font-light">这一页还没有信</p>
						<p className="mt-3 text-sm text-muted-foreground">
							回到前面的页看看吧。
						</p>
					</div>
				)}
			</div>

			{error && (
				<p className="mt-10 border-l-2 border-destructive pl-3 text-caption text-destructive animate-in fade-in duration-150">
					{error}
				</p>
			)}

			{/* 杂志式页码：双线压顶，宋体页码，文字翻页 */}
			{data.totalPages > 1 && (
				<nav aria-label="情书分页" className="mt-20">
					<div className="border-t-[3px] border-foreground pt-1.5 dark:border-paper/70">
						<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-foreground/70 pt-5 dark:border-paper/40">
							<button
								type="button"
								disabled={isLoading || data.page <= 1}
								onClick={() => goToPage(data.page - 1)}
								className="group flex items-center gap-2 text-caption tracking-[0.35em] transition-colors hover:text-rose disabled:pointer-events-none disabled:opacity-30"
							>
								<ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
								上一页
							</button>

							<div className="flex items-baseline gap-1 sm:gap-2">
								{pageWindow(data.page, data.totalPages).map((value, index) =>
									value === "…" ? (
										<span
											key={`gap-${index}`}
											aria-hidden
											className="px-1 font-serif text-lg text-muted-foreground/60"
										>
											…
										</span>
									) : (
										<button
											key={value}
											type="button"
											aria-label={`第 ${value} 页`}
											aria-current={value === data.page ? "page" : undefined}
											disabled={isLoading}
											onClick={() => goToPage(value)}
											className={cn(
												"px-2 py-1 font-serif text-xl tabular-nums transition duration-300 disabled:pointer-events-none",
												value === data.page
													? "text-[1.7rem] leading-none font-medium text-rose underline decoration-1 underline-offset-8"
													: "text-muted-foreground hover:-translate-y-0.5 hover:text-foreground"
											)}
										>
											{value}
										</button>
									)
								)}
							</div>

							<button
								type="button"
								disabled={isLoading || data.page >= data.totalPages}
								onClick={() => goToPage(data.page + 1)}
								className="group flex items-center gap-2 text-caption tracking-[0.35em] transition-colors hover:text-rose disabled:pointer-events-none disabled:opacity-30"
							>
								下一页
								{isLoading ? (
									<Loader2 className="size-3.5 animate-spin text-rose" />
								) : (
									<ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" />
								)}
							</button>
						</div>
						<p className="mt-4 text-center text-micro tracking-[0.35em] text-muted-foreground/70 uppercase">
							Page {data.page} of {data.totalPages} · 共 {data.total} 封
						</p>
					</div>
				</nav>
			)}
		</div>
	);
}
