import { PageHero } from "@/components/effects/page-hero";
import { LetterCard } from "@/components/letters/letter-card";
import { PhotoGrid } from "@/components/photos/photo-grid";
import { TimelineList } from "@/components/timeline/timeline-list";
import {
	getAllLetters,
	getLetterCommentsMap,
	getAllPhotos,
	getAllTimelineEvents,
} from "@/lib/content";

export default async function PrivatePage() {
	const [photos, letters, timeline] = await Promise.all([
		getAllPhotos(),
		getAllLetters(),
		getAllTimelineEvents(),
	]);

	const privatePhotos = photos.filter((photo) => photo.visibility === "private");
	const privateLetters = letters.filter((letter) => letter.visibility === "private");
	const privateTimeline = timeline.filter((event) => event.visibility === "private");
	const commentsByLetterId = await getLetterCommentsMap(
		privateLetters.map((letter) => letter.id)
	);

	return (
		<>
			<PageHero
				effect="both"
				imageAlt="雪夜里亮着灯的小木屋"
				imageId={30972912}
				kicker="Private"
				line="雪夜小木屋的窗里有灯，这里收藏着只属于我们的照片、情书和瞬间。"
				title="只属于我们的角落"
			/>
			<div className="memory-section">
				<div className="memory-shell space-y-12">

				<section className="space-y-6">
					<h2 className="text-lg font-semibold tracking-tight text-foreground">私密照片</h2>
					{privatePhotos.length > 0 ? (
						<PhotoGrid photos={privatePhotos} />
					) : (
						<p className="rounded-md border border-border/60 bg-card p-6 text-xs text-muted-foreground/80">
							还没有私密照片。
						</p>
					)}
				</section>

				<section className="grid gap-8 lg:grid-cols-2">
					<div className="space-y-6">
						<h2 className="text-lg font-semibold tracking-tight text-foreground">私密情书</h2>
						{privateLetters.length > 0 ? (
							privateLetters.map((letter) => (
								<LetterCard comments={commentsByLetterId.get(letter.id) ?? []} key={letter.id} letter={letter} />
							))
						) : (
							<p className="rounded-md border border-border/60 bg-card p-6 text-xs text-muted-foreground/80">
								还没有私密情书。
							</p>
						)}
					</div>
					<div className="space-y-6">
						<h2 className="text-lg font-semibold tracking-tight text-foreground">私密时间线</h2>
						{privateTimeline.length > 0 ? (
							<TimelineList events={privateTimeline} photos={photos} />
						) : (
							<p className="rounded-md border border-border/60 bg-card p-6 text-xs text-muted-foreground/80">
								还没有私密时间线。
							</p>
						)}
					</div>
				</section>
			</div>
			</div>
		</>
	);
}
