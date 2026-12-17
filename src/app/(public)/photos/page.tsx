import { ChapterHeading } from "@/components/brand";
import { PageHero } from "@/components/effects/page-hero";
import { Reveal } from "@/components/effects/reveal";
import { PhotoGrid } from "@/components/photos/photo-grid";
import { getPublicPhotos } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function PhotosPage() {
	const photos = await getPublicPhotos();

	return (
		<div className="overflow-x-clip">
			<PageHero
				chapter="02"
				effect="both"
				imageAlt="极光下的山峦与夜空"
				imageId={20681360}
				kicker="Photos — The Gallery"
				line="用照片定格的每一个瞬间，都是我们漫长岁月里最珍贵的收藏。"
				title="相册"
			>
				<p className="inline-flex items-center gap-2 border border-white/40 bg-white/12 px-4 py-1.5 font-mono text-xs tracking-[0.25em] text-white/90 uppercase backdrop-blur-md">
					已经收藏了 {photos.length} 张照片
				</p>
			</PageHero>

			{/* 画廊刊头：超大计数与标题对撞，手写批注保留 */}
			<section className="memory-shell pt-14 sm:pt-20">
				<Reveal>
					<ChapterHeading en="The Gallery" index="02" zh="画廊 · 收藏的瞬间" />
				</Reveal>
				<Reveal delay={0.1}>
					<div className="relative mt-10 grid items-end gap-8 lg:grid-cols-12">
						<h2 className="font-serif text-[clamp(2.9rem,8vw,6.5rem)] leading-[1.05] font-light tracking-wide lg:col-span-8">
							这一页，
							<br />
							贴满了<span className="text-rose">我们</span>。
						</h2>
						<div className="relative lg:col-span-4 lg:pb-2 lg:text-right">
							<p
								aria-hidden
								className="writing-vertical absolute -top-6 right-0 hidden font-serif text-sm text-muted-foreground/70 lg:block"
							>
								光影为证 · 岁月留痕
							</p>
							<p className="font-serif text-7xl leading-none font-light tabular-nums sm:text-8xl lg:pr-12">
								{photos.length}
								<span className="ml-2 align-baseline font-mono text-micro tracking-[0.35em] text-rose uppercase">
									Frames
								</span>
							</p>
							<p aria-hidden className="mt-4 rotate-[-1deg] font-hand text-lg text-rose/85 lg:pr-12">
								这一页贴满了我们 ♡
							</p>
						</div>
					</div>
					<div aria-hidden className="mt-12 border-t-4 border-foreground" />
					<div aria-hidden className="mt-1 border-t border-foreground/60" />
					<p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pt-3 pb-14 font-mono text-micro tracking-[0.3em] text-muted-foreground uppercase sm:pb-20">
						<span>Exhibition — Ongoing</span>
						<span className="hidden sm:inline">点开任意一张 · 进入相册</span>
						<span>Curated by us</span>
					</p>
				</Reveal>
			</section>

			{/* 全宽出血拼贴（PhotoGrid masonry 模式内部突破版心） */}
			<section className="memory-shell pb-28 sm:pb-36">
				<PhotoGrid masonry photos={photos} />
				<div aria-hidden className="mt-24 border-t border-foreground/60" />
				<div aria-hidden className="mt-1 border-t-4 border-foreground" />
				<p className="flex items-baseline justify-between pt-4 font-mono text-micro tracking-[0.35em] text-muted-foreground uppercase">
					<span>End of gallery</span>
					<span aria-hidden className="font-hand text-base tracking-normal text-rose/85 normal-case">
						下一张，还在路上 ♡
					</span>
				</p>
			</section>
		</div>
	);
}
