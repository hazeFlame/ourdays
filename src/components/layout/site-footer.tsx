import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";

const footerNav = [
	{ label: "故事", href: "/story", en: "Story" },
	{ label: "相册", href: "/photos", en: "Photos" },
	{ label: "时间线", href: "/timeline", en: "Timeline" },
	{ label: "纪念日", href: "/anniversaries", en: "Days" },
	{ label: "情书", href: "/letters", en: "Letters" },
] as const;

export function SiteFooter() {
	return (
		<footer className="border-t-4 border-ink dark:border-paper">
			<div className="memory-shell pt-12 pb-10">
				{/* 页脚刊头行 */}
				<div className="flex items-center justify-between gap-4 text-micro font-medium tracking-[0.35em] uppercase">
					<span className="inline-flex items-center gap-2">
						<Heart className="size-3.5 fill-rose-deep/15 text-rose-deep" />
						Our Days · 我们的情书
					</span>
					<span className="hidden text-muted-foreground md:inline">A magazine for two</span>
					<span className="font-mono tracking-[0.2em]">© {new Date().getFullYear()}</span>
				</div>

				{/* 大字刊名 + 描边英文 */}
				<div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
					<p className="font-serif text-[clamp(3rem,10vw,7rem)] leading-none font-light tracking-[0.1em]">
						我们的情书
					</p>
					<p
						aria-hidden
						className="text-outline-ink pb-2 font-serif text-[clamp(1.6rem,4.5vw,3.2rem)] leading-none font-light tracking-[0.3em] uppercase"
					>
						Our Days
					</p>
				</div>
				<div aria-hidden className="rule-double mt-8 text-ink dark:text-paper" />

				{/* 大字链接 + 竖排诗句 */}
				<div className="mt-10 grid gap-10 md:grid-cols-[1.2fr_1fr_auto]">
					<p className="max-w-sm font-serif text-lg leading-loose text-foreground/85">
						把相爱里的普通日子，认真存放在一个温柔的角落。等很多年以后翻开，每一页都还发着光。
					</p>
					<nav aria-label="页脚导航">
						{footerNav.map(({ label, href, en }, index) => (
							<Link
								className="group flex items-baseline gap-4 border-b border-ink/15 py-2.5 last:border-b-0 dark:border-paper/15"
								href={href}
								key={href}
							>
								<span className="font-mono text-micro tracking-[0.2em] text-rose-deep">
									{String(index + 1).padStart(2, "0")}
								</span>
								<span className="font-serif text-xl tracking-[0.25em] transition-colors group-hover:text-rose-deep">
									{label}
								</span>
								<span className="text-micro tracking-[0.3em] text-muted-foreground uppercase">{en}</span>
								<ArrowUpRight className="ml-auto size-4 self-center text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-rose-deep" />
							</Link>
						))}
					</nav>
					<p
						aria-hidden
						className="writing-vertical hidden font-serif text-sm text-muted-foreground/80 md:block"
					>
						愿我如星君如月，夜夜流光相皎洁
					</p>
				</div>

				<div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-ink/20 pt-4 text-micro tracking-[0.35em] text-muted-foreground uppercase dark:border-paper/20">
					<span>Our Little Universe</span>
					<span className="hidden sm:inline">Printed with love, every day</span>
					<span>End of Issue</span>
				</div>
			</div>
		</footer>
	);
}
