"use client";

import { useRef, useState } from "react";
import { Loader2, MailOpen } from "lucide-react";

import type { LettersPage } from "@/lib/content";
import { cn } from "@/lib/utils";
import { LetterCard } from "./letter-card";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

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

	return (
		<div ref={listTopRef} className="scroll-mt-24 space-y-5">
			<div
				aria-busy={isLoading}
				className={cn(
					"space-y-5 transition-opacity duration-300",
					isLoading && "pointer-events-none opacity-50"
				)}
			>
				{data.items.length > 0 ? (
					data.items.map(({ letter, comments }) => (
						<LetterCard
							key={`${data.page}-${letter.id}`}
							letter={letter}
							comments={comments}
						/>
					))
				) : (
					<div className="rounded-md border border-dashed border-rose/40 bg-card p-10 text-center">
						<MailOpen className="mx-auto size-6 text-rose/70" />
						<p className="mt-3 text-sm text-muted-foreground">
							这一页还没有信，回到前面的页看看吧。
						</p>
					</div>
				)}
			</div>

			{error && (
				<p className="text-center text-xs text-destructive animate-in fade-in duration-150">
					{error}
				</p>
			)}

			{data.totalPages > 1 && (
				<div className="flex flex-col items-center gap-3 pt-2">
					<Pagination aria-label="情书分页">
						<PaginationContent>
							<PaginationItem>
								<PaginationPrevious disabled={isLoading || data.page <= 1} onClick={() => goToPage(data.page - 1)} />
							</PaginationItem>
							{pageWindow(data.page, data.totalPages).map((value, index) =>
								value === "…" ? (
									<PaginationItem key={`gap-${index}`}><PaginationEllipsis /></PaginationItem>
								) : (
									<PaginationItem key={value}>
										<PaginationLink isActive={value === data.page} aria-label={`第 ${value} 页`} disabled={isLoading} onClick={() => goToPage(value)}>{value}</PaginationLink>
									</PaginationItem>
								)
							)}
							<PaginationItem>
								<PaginationNext disabled={isLoading || data.page >= data.totalPages} onClick={() => goToPage(data.page + 1)}>
									{isLoading ? <Loader2 className="size-4 animate-spin text-rose" /> : undefined}
								</PaginationNext>
							</PaginationItem>
						</PaginationContent>
					</Pagination>
					<p className="text-caption tracking-wide text-muted-foreground/60">
						共 {data.total} 封 · 第 {data.page} / {data.totalPages} 页
					</p>
				</div>
			)}
		</div>
	);
}
