import { ChapterHeading, CountBadge } from "@/components/brand";
import { PageHero } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { LettersFeed } from "@/components/letters/letters-feed";
import { getPublicLettersPage } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function LettersPage() {
	// First page is rendered on the server (letters + comments in one go);
	// turning pages afterwards costs a single /api/letters request.
	const initialPage = await getPublicLettersPage(1, 6);

	return (
		<>
			<PageHero
				chapter="05"
				effect="both"
				imageAlt="夜空下升起的天灯"
				imageId={625789}
				kicker="Letters"
				line="写给彼此的话，一封一封存放在这里。路过的人，也可以留下一句祝福。"
				title="留言 / 情书"
			>
				<CountBadge className="border-white/30 bg-white/10 text-white">已收藏 {initialPage.total} 封</CountBadge>
			</PageHero>

			<div className="border-b border-border/40 pb-20 sm:pb-28">
				<div className="memory-shell pt-10 sm:pt-14">
					{/* —— 专栏报头 —— */}
					<div className="border-t-[3px] border-foreground pt-1.5 dark:border-paper/70">
						<div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-foreground/70 pt-3 dark:border-paper/40">
							<p className="font-serif text-sm tracking-[0.35em]">
								情书专栏
								<span className="ml-3 font-sans text-micro tracking-[0.3em] text-muted-foreground uppercase">
									The Letters Column
								</span>
							</p>
							<p className="text-micro tracking-[0.25em] text-muted-foreground">
								不定期连载 · 写给彼此
							</p>
							<p className="text-micro tracking-[0.25em] text-muted-foreground">
								已收藏{" "}
								<span className="font-serif text-base text-rose">
									{initialPage.total}
								</span>{" "}
								封
							</p>
						</div>
					</div>

					<ChapterHeading
						className="mt-10 sm:mt-14"
						en="Letters"
						index="05"
						zh="情书专栏"
					/>

					{/* —— 不对称网格：专栏正文 + 右侧边栏 —— */}
					<div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
						<div className="min-w-0">
							<LettersFeed initialPage={initialPage} />
						</div>

						<aside className="order-first lg:order-last">
							<Reveal className="lg:sticky lg:top-28">
								<div className="flex gap-8 lg:block">
									<p
										aria-hidden
										className="writing-vertical hidden shrink-0 font-serif text-xl text-foreground/80 lg:block"
									>
										慢慢读，都是写给你的
									</p>

									<div className="min-w-0 flex-1 lg:mt-10 lg:border-t lg:border-foreground/60 lg:pt-6 dark:lg:border-paper/40">
										<p className="text-micro font-semibold tracking-[0.4em] uppercase">
											编者按
											<span className="ml-3 font-normal text-muted-foreground">
												Editor&apos;s Note
											</span>
										</p>
										<p className="mt-4 font-serif text-[0.95rem] leading-[1.9] text-muted-foreground">
											写给彼此的话，一封一封存放在这里。路过的人，也可以留下一句祝福——它会作为读者来信，附在每封信的文末。
										</p>

										<dl className="mt-8 space-y-0 border-t border-border">
											<div className="flex items-baseline justify-between border-b border-border py-3">
												<dt className="text-micro tracking-[0.3em] text-muted-foreground uppercase">
													总封数
												</dt>
												<dd className="font-serif text-3xl leading-none font-light tabular-nums">
													{initialPage.total}
												</dd>
											</div>
											<div className="flex items-baseline justify-between border-b border-border py-3">
												<dt className="text-micro tracking-[0.3em] text-muted-foreground uppercase">
													每页
												</dt>
												<dd className="font-serif text-3xl leading-none font-light tabular-nums">
													{initialPage.pageSize}
													<span className="ml-1 text-sm text-muted-foreground">
														封
													</span>
												</dd>
											</div>
											<div className="flex items-baseline justify-between border-b border-border py-3">
												<dt className="text-micro tracking-[0.3em] text-muted-foreground uppercase">
													总页数
												</dt>
												<dd className="font-serif text-3xl leading-none font-light tabular-nums">
													{initialPage.totalPages}
												</dd>
											</div>
										</dl>

										<p
											aria-hidden
											className="mt-8 hidden -rotate-2 font-hand text-lg text-rose/85 lg:block"
										>
											慢慢读，都是写给你的 ↘
										</p>
									</div>
								</div>
							</Reveal>
						</aside>
					</div>
				</div>
			</div>
		</>
	);
}
