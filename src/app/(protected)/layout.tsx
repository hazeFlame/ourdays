import { requireUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	await requireUser();

	return (
		<>
			{/* Folio line — the private edition's running head, above every protected page */}
			<div className="border-b border-ink/70 dark:border-paper/40">
				<div className="mx-auto flex w-full max-w-[90rem] items-baseline justify-between gap-4 px-6 py-2.5 sm:px-8 lg:px-12">
					<p className="font-mono text-micro uppercase tracking-[0.35em]">
						Ourdays <span className="text-rose">·</span> Private Edition
					</p>
					<p className="hidden font-serif text-caption tracking-[0.3em] text-muted-foreground sm:block">
						只属于两个人的刊物
					</p>
					<p className="font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
						No. <span className="text-rose">02</span> — For Two Only
					</p>
				</div>
			</div>
			{children}
		</>
	);
}
