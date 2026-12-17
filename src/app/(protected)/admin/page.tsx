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
				<div className="memory-shell">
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
