"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Menu, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

const navItems = [
	{ label: "故事", href: "/story", en: "Story", desc: "我们的爱情自传" },
	{ label: "相册", href: "/photos", en: "Photos", desc: "定格的甜蜜瞬间" },
	{ label: "时间线", href: "/timeline", en: "Timeline", desc: "一起走过的足迹" },
	{ label: "纪念日", href: "/anniversaries", en: "Days", desc: "每一个重要日子" },
	{ label: "情书", href: "/letters", en: "Letters", desc: "写给彼此的悄悄话" },
] as const;

function issueNo(index: number) {
	return String(index + 1).padStart(2, "0");
}

function NavLinks() {
	return (
		<>
			{navItems.map(({ label, href }, index) => (
				<Link
					className="group flex items-baseline gap-1.5 px-4 py-2 first:pl-0 last:pr-0"
					href={href}
					key={href}
				>
					<span className="font-mono text-[0.6rem] tracking-[0.15em] text-rose-deep">
						{issueNo(index)}
					</span>
					<span className="border-b-2 border-transparent pb-0.5 text-xs font-medium tracking-[0.35em] text-foreground/70 transition-colors group-hover:border-rose-deep group-hover:text-foreground">
						{label}
					</span>
				</Link>
			))}
		</>
	);
}

function MobileNavLinks({ onNavigate }: { onNavigate?: () => void }) {
	return (
		<div>
			{navItems.map(({ label, href, en, desc }, index) => (
				<Link
					className="group flex items-baseline gap-4 border-b border-ink/15 py-4 transition-colors last:border-b-0 hover:bg-muted/30 dark:border-paper/15"
					href={href}
					key={href}
					onClick={onNavigate}
				>
					<span className="text-outline-rose font-serif text-3xl leading-none font-light">
						{issueNo(index)}
					</span>
					<span className="min-w-0 flex-1">
						<span className="flex items-baseline gap-3">
							<span className="font-serif text-xl tracking-[0.2em]">{label}</span>
							<span className="text-micro tracking-[0.3em] text-muted-foreground uppercase">{en}</span>
						</span>
						<span className="mt-1 block text-caption text-muted-foreground">{desc}</span>
					</span>
					<ChevronRight className="size-4 shrink-0 self-center text-muted-foreground/40 transition-transform group-hover:translate-x-0.5" />
				</Link>
			))}
		</div>
	);
}

export function SiteHeader() {
	const [open, setOpen] = React.useState(false);

	return (
		<header className="sticky top-0 z-50 border-b-4 border-ink bg-background/85 backdrop-blur-md dark:border-paper">
			<div className="memory-shell flex h-[4.5rem] items-center justify-between gap-6">
				{/* 刊名 */}
				<Link className="group flex items-baseline gap-3" href="/">
					<Heart className="size-4 shrink-0 translate-y-0.5 fill-rose-deep/15 text-rose-deep stroke-[1.5]" />
					<span className="font-serif text-2xl font-light tracking-[0.22em] whitespace-nowrap sm:text-[1.7rem]">
						我们的情书
					</span>
					<span className="hidden text-micro tracking-[0.4em] text-muted-foreground uppercase lg:inline">
						Our Days
					</span>
				</Link>

				<nav className="hidden items-center divide-x divide-ink/10 md:flex dark:divide-paper/10">
					<NavLinks />
				</nav>

				<Sheet onOpenChange={setOpen} open={open}>
					<SheetTrigger
						className={cn(
							buttonVariants({ variant: "ghost", size: "icon" }),
							"rounded-none md:hidden"
						)}
					>
						<Menu className="size-5" />
						<span className="sr-only">打开菜单</span>
					</SheetTrigger>
					<SheetContent className="flex h-full w-80 max-w-[88vw] flex-col bg-background p-0" side="right">
						<SheetHeader className="border-b-4 border-ink p-6 pb-5 text-left dark:border-paper">
							<p className="text-micro tracking-[0.4em] text-muted-foreground uppercase">
								Contents · 目录
							</p>
							<SheetTitle>
								<Link
									className="mt-2 flex items-baseline gap-2.5"
									href="/"
									onClick={() => setOpen(false)}
								>
									<Heart className="size-4 translate-y-0.5 fill-rose-deep/15 text-rose-deep stroke-[1.5]" />
									<span className="font-serif text-2xl font-light tracking-[0.22em]">我们的情书</span>
								</Link>
							</SheetTitle>
						</SheetHeader>
						<nav className="flex-1 overflow-y-auto px-6 py-2">
							<MobileNavLinks onNavigate={() => setOpen(false)} />
						</nav>
						<div className="mt-auto flex items-end justify-between gap-4 border-t border-ink/20 p-6 dark:border-paper/20">
							<div className="space-y-2">
								<p className="text-micro font-semibold tracking-[0.35em] text-rose-deep uppercase">
									Our Little Universe
								</p>
								<p className="font-serif text-sm text-muted-foreground italic">
									“ 遇见你，是所有美好的开始 ”
								</p>
							</div>
							<p aria-hidden className="writing-vertical hidden font-serif text-xs text-muted-foreground/70 sm:block">
								夜夜流光相皎洁
							</p>
						</div>
					</SheetContent>
				</Sheet>
			</div>
			{/* 双线：粗线下再压一条细线 */}
			<div aria-hidden className="h-[3px] border-t border-ink/50 dark:border-paper/50" />
		</header>
	);
}
