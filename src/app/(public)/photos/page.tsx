import { PageHero } from "@/components/effects/page-hero";
import { PhotoGrid } from "@/components/photos/photo-grid";
import { getPublicPhotos } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function PhotosPage() {
	const photos = await getPublicPhotos();

	return (
		<>
			<PageHero
				effect="both"
				imageAlt="极光下的山峦与夜空"
				imageId={20681360}
				kicker="Photos"
				line="用照片定格的每一个瞬间，都是我们漫长岁月里最珍贵的收藏。"
				title="相册"
			>
				<p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-xs tracking-wider text-white/90 ring-1 ring-white/30 backdrop-blur-md">
					已经收藏了 {photos.length} 张照片
				</p>
			</PageHero>

			<div className="border-b border-border/40 pb-16 sm:pb-24">
				<div className="memory-shell pt-10">
					<PhotoGrid masonry photos={photos} />
				</div>
			</div>
		</>
	);
}
