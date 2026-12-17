import { Kicker } from "@/components/brand";
import { PageHero } from "@/components/effects/page-hero";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import {
	getAdminAnniversaries,
	getAllLetters,
	getAllPhotos,
	getAllTimelineEvents,
	getSiteSettings,
} from "@/lib/content";

export default async function AdminPage() {
	const [settings, photos, letters, timeline, anniversaries] = await Promise.all([
		getSiteSettings(),
		getAllPhotos(),
		getAllLetters(),
		getAllTimelineEvents(),
		getAdminAnniversaries(),
	]);

	const stats = [
		{ count: photos.length, en: "Photographs", zh: "照片" },
		{ count: letters.length, en: "Letters", zh: "情书" },
		{ count: timeline.length, en: "Moments", zh: "时间线" },
		{ count: anniversaries.length, en: "Anniversaries", zh: "纪念日" },
	];

	return (
		<>
			<PageHero
				className="min-h-[16rem] sm:min-h-[34vh]"
				effect="stars"
				imageAlt="银河下的雪山"
				imageId={14082637}
				kicker="Admin"
				line="在这里打理我们的星系：照片、情书、时间线和每一个纪念日。"
				title="后台"
			/>
			<div className="memory-section">
				<div className="mx-auto w-full max-w-[90rem] px-6 sm:px-8 lg:px-12">
					{/* ── Newsroom masthead with oversized ledger figures ── */}
					<header className="relative mb-14 sm:mb-20">
						<p
							aria-hidden
							className="writing-vertical pointer-events-none absolute -right-2 top-2 hidden font-serif text-sm text-muted-foreground/70 xl:block"
						>
							编辑部 · 今日出刊
						</p>
						<div className="flex flex-wrap items-baseline justify-between gap-3 border-t-4 border-ink pt-4 dark:border-paper">
							<Kicker>The Newsroom — 编辑部工作台</Kicker>
							<p className="font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
								Desk <span className="text-rose">/</span> Layout &amp; Letters
							</p>
						</div>
						<h2 className="mt-6 font-serif text-[clamp(3rem,9vw,7rem)] font-light leading-[0.98] tracking-wide">
							编辑部<span className="text-rose">工作台</span>
						</h2>
						<dl className="mt-8 grid grid-cols-2 border-y border-ink/70 dark:border-paper/40 lg:grid-cols-4">
							{stats.map((stat, i) => (
								<div
									className={
										i === 0
											? "py-6 pr-4"
											: "border-l border-ink/20 px-4 py-6 dark:border-paper/20 sm:px-6"
									}
									key={stat.en}
								>
									<dd className="font-serif text-5xl font-light leading-none tabular-nums sm:text-6xl lg:text-7xl">
										{String(stat.count).padStart(2, "0")}
									</dd>
									<dt className="mt-3 font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
										<span className="text-rose">{String(i + 1).padStart(2, "0")}</span>
										{"  "}
										{stat.en} · {stat.zh}
									</dt>
								</div>
							))}
						</dl>
					</header>

					<AdminDashboard
						anniversaries={anniversaries}
						letters={letters}
						photos={photos}
						settings={settings}
						timeline={timeline}
					/>
				</div>
			</div>
		</>
	);
}
