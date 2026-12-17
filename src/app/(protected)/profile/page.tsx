import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";

import { Kicker } from "@/components/brand";
import { PageHero } from "@/components/effects/page-hero";
import { requireSession } from "@/lib/auth-session";

export default async function ProfilePage() {
	const session = await requireSession();
	const { user } = session;

	const rows = [
		{ en: "Name", zh: "名称", value: user.name || "未设置" },
		{ en: "Email", zh: "邮箱", value: user.email },
		{ en: "Role", zh: "身份", value: "编辑部 · 后台账号" },
		{ en: "Status", zh: "状态", value: "已登录 — Online" },
	];

	return (
		<>
			<PageHero
				imageAlt="夜樱与路灯"
				imageId={12154985}
				kicker="Account"
				line="这个账号用于进入后台，维护公开展示内容和私密收藏。"
				title="后台账号"
			/>
			<div className="memory-section">
				<div className="memory-shell">
					{/* ── The interview: cover-line masthead ── */}
					<header className="relative">
						<p
							aria-hidden
							className="writing-vertical pointer-events-none absolute -right-2 top-2 hidden font-serif text-sm text-muted-foreground/70 xl:block"
						>
							本期人物 · 守刊人
						</p>
						<div className="flex flex-wrap items-baseline justify-between gap-3 border-t-4 border-ink pt-4 dark:border-paper">
							<Kicker>The Interview — 人物专访</Kicker>
							<p className="font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
								Profile <span className="text-rose">/</span> No. 01
							</p>
						</div>
						<h2 className="mt-8 break-words font-serif text-[clamp(3rem,10vw,7.5rem)] font-light leading-[1.02] tracking-wide">
							{user.name || "未设置"}
						</h2>
						<p className="mt-6 max-w-xl font-serif text-lg font-light leading-relaxed text-muted-foreground sm:text-xl">
							这一刊的守刊人。公开的故事由他排版，私密的收藏由他保管——
							后台的门，只为两个人开。
						</p>
					</header>

					{/* ── Asymmetric spread: narrow margin note × ruled dossier ── */}
					<div className="mt-16 grid gap-14 sm:mt-24 lg:grid-cols-12 lg:gap-10">
						<aside className="lg:col-span-3">
							<div className="flex items-center gap-3 border-t-2 border-ink pt-4 dark:border-paper">
								<ShieldCheck className="size-4 shrink-0 text-rose" />
								<p className="font-mono text-micro uppercase tracking-[0.3em]">
									Login — 登录信息
								</p>
							</div>
							<p className="mt-5 font-serif text-base font-light leading-loose text-muted-foreground">
								<span className="float-left mr-3 font-serif text-6xl font-light leading-[0.85] text-rose">
									这
								</span>
								个账号用于进入后台，维护公开展示内容和私密收藏。
								每一张照片、每一封情书的上架与下架，都从这里经手。
							</p>
							<p
								aria-hidden
								className="writing-vertical mt-10 hidden font-serif text-sm text-muted-foreground/70 lg:block"
							>
								夜樱与路灯下 · 访谈于此
							</p>
						</aside>

						<section className="lg:col-span-8 lg:col-start-5">
							<dl>
								{rows.map((row, i) => (
									<div
										className={
											i === rows.length - 1
												? "grid gap-2 border-y border-ink/70 py-6 dark:border-paper/40 sm:grid-cols-12 sm:items-baseline sm:gap-6"
												: "grid gap-2 border-t border-ink/70 py-6 dark:border-paper/40 sm:grid-cols-12 sm:items-baseline sm:gap-6"
										}
										key={row.en}
									>
										<dt className="flex items-baseline gap-3 sm:col-span-4">
											<span className="font-mono text-caption tracking-[0.25em] text-rose">
												{String(i + 1).padStart(2, "0")}
											</span>
											<span className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
												{row.en} · {row.zh}
											</span>
										</dt>
										<dd className="flex min-w-0 items-baseline gap-2 break-all font-serif text-2xl font-light tracking-wide sm:col-span-8 sm:text-3xl">
											{row.en === "Email" ? (
												<Mail className="size-4 shrink-0 translate-y-0.5 text-rose" />
											) : null}
											{row.value}
										</dd>
									</div>
								))}
							</dl>

							{/* Editorial call-to-action, ruled top and bottom */}
							<Link
								className="group mt-14 flex items-baseline justify-between gap-6 border-y-2 border-ink py-7 transition-colors hover:bg-ink hover:text-paper dark:border-paper dark:hover:bg-paper dark:hover:text-ink"
								href="/admin"
							>
								<span className="pl-1">
									<span className="block font-mono text-micro uppercase tracking-[0.35em] text-rose">
										To the Newsroom
									</span>
									<span className="mt-2 block font-serif text-3xl font-light tracking-wide sm:text-5xl">
										进入后台编辑
									</span>
								</span>
								<ArrowUpRight className="mr-1 size-8 shrink-0 self-center transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 sm:size-12" />
							</Link>
							<p className="mt-6 font-serif text-sm font-light text-muted-foreground">
								—— 专访完。接下来，去编辑部把这一期排好。
							</p>
						</section>
					</div>
				</div>
			</div>
		</>
	);
}
