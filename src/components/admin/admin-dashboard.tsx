"use client";

import { useState, useRef, useCallback, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
	CalendarHeart,
	Check,
	ImagePlus,
	LayoutDashboard,
	Loader2,
	LogOut,
	PenLine,
	Plus,
	Settings,
	Trash2,
	User,
	X,
	Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
	createAnniversary,
	createLetter,
	createPhoto,
	createTimelineEvent,
	deleteAnniversary,
	deleteLetter,
	deletePhoto,
	deleteTimelineEvent,
	updateAnniversary,
	updateLetter,
	updatePhoto,
	updateSettings,
	updateTimelineEvent,
	updateAlbum,
	deleteAlbum,
} from "@/lib/actions/content";
import type {
	MemoryAnniversary,
	MemoryLetter,
	MemoryPhoto,
	MemoryTimelineEvent,
	SiteSettings,
} from "@/lib/content";
import { compressAndConvertToWebp } from "@/lib/image-compress";
import {
	ANNIVERSARY_TYPE_LUNAR_ANNUAL,
	ANNIVERSARY_TYPE_OPTIONS,
	LUNAR_DAY_OPTIONS,
	LUNAR_MONTH_OPTIONS,
	formatAnniversaryDisplayDate,
	getAnniversaryTypeLabel,
	normalizeAnniversaryType,
	parseAnniversaryMonthDay,
	serializeLunarAnniversaryDate,
	toDateInputValue,
} from "@/lib/date";

type AdminDashboardProps = {
	anniversaries: MemoryAnniversary[];
	letters: MemoryLetter[];
	photos: MemoryPhoto[];
	settings: SiteSettings;
	timeline: MemoryTimelineEvent[];
};

export type UploadItem = {
	id: string;
	preview: string;
	file: File;
	compressed: File | null;
	progress?: number;
	status?: "waiting" | "compressing" | "uploading" | "success" | "error";
};

type ActionResult = {
	error?: string;
	ok?: boolean;
};

type Tab = "photos" | "letters" | "timeline" | "anniversaries" | "settings";

const tabs: { id: Tab; label: string; en: string; index: string; icon: React.ReactNode }[] = [
	{ id: "photos", label: "相册", en: "Photographs", index: "01", icon: <ImagePlus className="size-4" /> },
	{ id: "letters", label: "情书", en: "Letters", index: "02", icon: <PenLine className="size-4" /> },
	{ id: "timeline", label: "时间线", en: "Moments", index: "03", icon: <Clock className="size-4" /> },
	{ id: "anniversaries", label: "纪念日", en: "Anniversaries", index: "04", icon: <CalendarHeart className="size-4" /> },
	{ id: "settings", label: "站点设置", en: "Masthead", index: "05", icon: <Settings className="size-4" /> },
];

/** Square, ink-block editorial button (overrides the default shadcn radius). */
const editorialButtonClass =
	"h-11 rounded-none bg-ink px-6 font-mono text-caption uppercase tracking-[0.25em] text-paper transition-colors hover:bg-rose hover:text-white dark:bg-paper dark:text-ink dark:hover:bg-rose dark:hover:text-white";
const editorialDangerClass =
	"h-11 rounded-none px-6 font-mono text-caption uppercase tracking-[0.25em]";

function getString(formData: FormData, key: string) {
	const value = formData.get(key);
	return typeof value === "string" ? value : "";
}

function getFile(formData: FormData, key: string) {
	const value = formData.get(key);
	return value instanceof File && value.size > 0 ? value : null;
}

const inputClass =
	"h-11 w-full rounded-none border-0 border-b border-ink/30 bg-transparent px-0 font-serif text-base tracking-wide outline-none transition placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground/60 focus-visible:border-rose dark:border-paper/30";
const textareaClass =
	"min-h-[120px] w-full resize-none rounded-none border-0 border-b border-ink/30 bg-transparent px-0 py-2 font-serif text-base leading-loose tracking-wide outline-none transition placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground/60 focus-visible:border-rose dark:border-paper/30";
const selectClass =
	"h-11 w-full rounded-none border-0 border-b border-ink/30 bg-transparent px-0 font-serif text-base tracking-wide outline-none transition focus-visible:border-rose dark:border-paper/30";

function Field({
	children,
	label,
	hint,
}: {
	children: React.ReactNode;
	label: string;
	hint?: string;
}) {
	return (
		<label className="block space-y-1">
			<span className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
				<span className="text-rose">—</span> {label}
			</span>
			{children}
			{hint ? <span className="text-caption text-muted-foreground">{hint}</span> : null}
		</label>
	);
}

// Image upload with preview
function ImageUpload({
	name,
	label,
	existingUrl,
	multiple,
	files = [],
	onChange,
}: {
	name: string;
	label: string;
	existingUrl?: string | null;
	multiple?: boolean;
	files?: UploadItem[];
	onChange?: (files: UploadItem[]) => void;
}) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isCompressing, setIsCompressing] = useState(false);

	const [singlePreview, setSinglePreview] = useState<string | null>(existingUrl ?? null);
	const singleCompressedRef = useRef<File | null>(null);

	const updateInputFiles = (filesList: File[]) => {
		if (!inputRef.current) return;
		try {
			const dataTransfer = new DataTransfer();
			filesList.forEach((file) => {
				dataTransfer.items.add(file);
			});
			inputRef.current.files = dataTransfer.files;
		} catch (err) {
			console.error("Failed to set files via DataTransfer:", err);
		}
	};

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const selectedFiles = Array.from(e.target.files || []);
		if (selectedFiles.length === 0) return;

		if (multiple) {
			const newItems = selectedFiles.map((file) => ({
				id: Math.random().toString(36).substring(2, 9),
				preview: URL.createObjectURL(file),
				file,
				compressed: null as File | null,
				status: "compressing" as const,
			}));

			const updatedFiles = [...files, ...newItems];
			onChange?.(updatedFiles);
			setIsCompressing(true);

			const compressedItems = await Promise.all(
				newItems.map(async (item) => {
					try {
						const compressed = await compressAndConvertToWebp(item.file, 0.8, 1200);
						return { ...item, compressed, status: "waiting" as const };
					} catch {
						return { ...item, status: "waiting" as const };
					}
				})
			);

			const finalFiles = updatedFiles.map((p) => {
				const match = compressedItems.find((u) => u.id === p.id);
				return match ? match : p;
			});
			onChange?.(finalFiles);
			updateInputFiles(finalFiles.map((m) => m.compressed || m.file));
			setIsCompressing(false);
		} else {
			const file = selectedFiles[0];
			const objectUrl = URL.createObjectURL(file);
			setSinglePreview(objectUrl);
			setIsCompressing(true);
			try {
				const compressed = await compressAndConvertToWebp(file, 0.8, 1200);
				singleCompressedRef.current = compressed;
				updateInputFiles([compressed]);
			} catch {
				singleCompressedRef.current = file;
				updateInputFiles([file]);
			} finally {
				setIsCompressing(false);
			}
		}
	};

	const removeMultipleItem = (id: string) => {
		const filtered = files.filter((item) => item.id !== id);
		onChange?.(filtered);
		updateInputFiles(filtered.map((m) => m.compressed || m.file));
	};

	const clearSinglePreview = () => {
		setSinglePreview(null);
		singleCompressedRef.current = null;
		if (inputRef.current) inputRef.current.value = "";
	};

	if (multiple) {
		return (
			<div className="space-y-3">
				<span className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground"><span className="text-rose">—</span> {label}</span>
				<input
					ref={inputRef}
					accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
					className="hidden"
					name={name}
					onChange={handleFileChange}
					type="file"
					multiple
				/>

				{files.length > 0 ? (
					<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
						{files.map((item) => (
							<div key={item.id} className="group relative aspect-square overflow-hidden border border-ink/20 bg-muted dark:border-paper/20">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									alt="预览"
									className="h-full w-full object-cover"
									src={item.preview}
								/>
								
								{item.status === "compressing" && (
									<div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 text-white text-micro gap-1">
										<Loader2 className="size-3.5 animate-spin text-white" />
										<span>压缩中...</span>
									</div>
								)}
								{item.status === "uploading" && (
									<div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white text-micro gap-1">
										<Loader2 className="size-3.5 animate-spin text-primary" />
										<span className="font-semibold">{item.progress || 0}%</span>
									</div>
								)}
								{item.status === "success" && (
									<div className="absolute inset-0 flex flex-col items-center justify-center bg-green-600/80 text-white text-micro gap-1">
										<Check className="size-5" />
										<span>成功</span>
									</div>
								)}
								{item.status === "error" && (
									<div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/80 text-white text-micro gap-1">
										<X className="size-5" />
										<span>失败</span>
									</div>
								)}

								<button
									className="absolute right-1.5 top-1.5 flex size-5.5 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
									onClick={() => removeMultipleItem(item.id)}
									type="button"
								>
									<X className="size-3" />
								</button>
							</div>
						))}
						<button
							className="flex aspect-square flex-col items-center justify-center gap-1.5 border border-dashed border-ink/35 text-muted-foreground transition hover:border-rose hover:text-rose dark:border-paper/35"
							onClick={() => inputRef.current?.click()}
							type="button"
						>
							<Plus className="size-5" />
							<span className="text-micro tracking-wider uppercase font-semibold">添加更多</span>
						</button>
					</div>
				) : (
					<button
						className="flex h-44 w-full flex-col items-center justify-center gap-2 border border-dashed border-ink/35 text-muted-foreground transition hover:border-rose hover:text-rose dark:border-paper/35"
						onClick={() => inputRef.current?.click()}
						type="button"
					>
						<ImagePlus className="size-6 text-muted-foreground/80" />
						<span className="font-serif text-xl font-light tracking-wide text-foreground">点击选择多张图片</span>
						<span className="text-micro text-muted-foreground">自动压缩为 WebP · 支持批量上传</span>
					</button>
				)}
			</div>
		);
	}

	return (
		<div className="space-y-2">
			<span className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground"><span className="text-rose">—</span> {label}</span>
			<input
				ref={inputRef}
				accept="image/avif,image/gif,image/jpeg,image/png,image/webp"
				className="hidden"
				name={name}
				onChange={handleFileChange}
				type="file"
			/>
			{singlePreview ? (
				<div className="relative overflow-hidden border border-ink/20 bg-muted dark:border-paper/20">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						alt="预览"
						className="max-h-56 w-full object-cover"
						src={singlePreview}
					/>
					{isCompressing ? (
						<div className="absolute inset-0 flex items-center justify-center bg-black/45">
							<Loader2 className="size-5 animate-spin text-white" />
							<span className="ml-2 text-xs text-white">压缩中...</span>
						</div>
					) : null}
					<button
						className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
						onClick={clearSinglePreview}
						type="button"
					>
						<X className="size-3.5" />
					</button>
				</div>
			) : (
				<button
					className="flex h-44 w-full flex-col items-center justify-center gap-2 border border-dashed border-ink/35 text-muted-foreground transition hover:border-rose hover:text-rose dark:border-paper/35"
					onClick={() => inputRef.current?.click()}
					type="button"
				>
					<ImagePlus className="size-6 text-muted-foreground/80" />
					<span className="font-serif text-xl font-light tracking-wide text-foreground">点击选择图片</span>
					<span className="text-micro text-muted-foreground">自动压缩为 WebP · 最大边 1200px</span>
				</button>
			)}
			{!singlePreview && (
				<Button
					className="h-11 w-full rounded-none border-ink/40 font-mono text-caption uppercase tracking-[0.25em] dark:border-paper/40"
					onClick={() => inputRef.current?.click()}
					size="sm"
					type="button"
					variant="outline"
				>
					选择图片
				</Button>
			)}
		</div>
	);
}

// ── Toast system ──────────────────────────────────────
type ToastItem = { id: number; message: string; isError: boolean };

function ToastContainer({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
	return (
		<div className="fixed right-3 top-16 z-[100] flex flex-col gap-2 w-[calc(100vw-1.5rem)] max-w-sm pointer-events-none sm:right-4 sm:top-20 sm:w-80">
			{toasts.map((t) => (
				<div
					key={t.id}
					className={`pointer-events-auto flex items-start gap-3 border border-l-4 px-4 py-3 text-xs tracking-wide shadow-lift animate-in slide-in-from-right-4 fade-in duration-300 ${
						t.isError
							? "bg-background border-ink/20 border-l-destructive text-destructive dark:border-paper/20"
							: "bg-background border-ink/20 border-l-rose text-foreground dark:border-paper/20"
					}`}
				>
					<span className={`mt-0.5 flex size-4 shrink-0 items-center justify-center ${
						t.isError ? "bg-destructive/10 text-destructive" : "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400"
					}`}>
						{t.isError
							? <X className="size-2.5" />
							: <Check className="size-2.5" />}
					</span>
					<span className="flex-1 leading-relaxed font-semibold">{t.message}</span>
					<button
						className="mt-0.5 shrink-0 opacity-50 hover:opacity-100 transition-opacity"
						onClick={() => onDismiss(t.id)}
						type="button"
					>
						<X className="size-3" />
					</button>
				</div>
			))}
		</div>
	);
}

export function AdminDashboard({
	anniversaries,
	letters,
	photos,
	settings,
	timeline,
}: AdminDashboardProps) {
	const router = useRouter();
	const { data: session } = authClient.useSession();
	const user = session?.user;
	const displayName = user?.name || user?.email?.split("@")[0] || "用户";

	const signOut = async () => {
		await authClient.signOut();
		window.location.href = "/";
	};
	const [activeTab, setActiveTab] = useState<Tab>("photos");
	const tabCounts: Record<Tab, number> = {
		photos: photos.length,
		letters: letters.length,
		timeline: timeline.length,
		anniversaries: anniversaries.length,
		settings: 1,
	};
	const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];
	const [toasts, setToasts] = useState<ToastItem[]>([]);
	const [isPending, setIsPending] = useState(false);
	const [uploadFiles, setUploadFiles] = useState<UploadItem[]>([]);
	const toastIdRef = useRef(0);

	const pushToast = useCallback((message: string, isError: boolean) => {
		const id = ++toastIdRef.current;
		setToasts((prev) => [...prev, { id, message, isError }]);
		setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
	}, []);

	const dismissToast = useCallback((id: number) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	const runAction = async (
		action: Promise<ActionResult>,
		successMessage: string,
		form?: HTMLFormElement
	) => {
		setIsPending(true);
		const result = await action;
		setIsPending(false);

		if (result.error) {
			pushToast(result.error, true);
			return;
		}

		form?.reset();
		pushToast(successMessage, false);
		router.refresh();
	};

	const uploadFile = (
		file: File,
		kind: string,
		onProgress?: (percent: number) => void
	): Promise<string> => {
		return new Promise((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			const body = new FormData();
			body.set("file", file);
			body.set("kind", kind);

			xhr.open("POST", "/api/uploads");

			if (xhr.upload && onProgress) {
				xhr.upload.onprogress = (event) => {
					if (event.lengthComputable) {
						const percent = Math.round((event.loaded / event.total) * 100);
						onProgress(percent);
					}
				};
			}

			xhr.onload = () => {
				if (xhr.status >= 200 && xhr.status < 300) {
					try {
						const payload = JSON.parse(xhr.responseText) as { error?: string; url?: string };
						if (payload.url) {
							resolve(payload.url);
						} else {
							reject(new Error(payload.error || "上传结果缺少图片地址。"));
						}
					} catch {
						reject(new Error("解析服务器响应失败。"));
					}
				} else {
					try {
						const payload = JSON.parse(xhr.responseText) as { error?: string };
						reject(new Error(payload.error || "图片上传失败。"));
					} catch {
						reject(new Error(`图片上传失败，状态码: ${xhr.status}`));
					}
				}
			};

			xhr.onerror = () => {
				reject(new Error("网络连接失败。"));
			};

			xhr.send(body);
		});
	};

	/** 校验必填字段，任意一项为空时推送 toast 并返回 false */
	const validate = (rules: { value: string; label: string }[]): boolean => {
		for (const { value, label } of rules) {
			if (!value.trim()) {
				pushToast(`「${label}」不能为空`, true);
				return false;
			}
		}
		return true;
	};

	const submitPhoto = async (event: FormEvent<HTMLFormElement>, id?: string) => {
		event.preventDefault();
		const form = event.currentTarget;
		const formData = new FormData(form);
		const title = getString(formData, "title");
		const visibility = getString(formData, "visibility") || "public";

		if (id) {
			const file = getFile(formData, "image");
			let imageUrl = "";
			try {
				if (file) {
					imageUrl = await uploadFile(file, visibility === "private" ? "private" : "photo");
				}
			} catch (error) {
				pushToast(error instanceof Error ? error.message : "图片上传失败。", true);
				return;
			}

			const input = {
				description: getString(formData, "description"),
				imageUrl,
				location: getString(formData, "location"),
				sortOrder: getString(formData, "sortOrder"),
				takenAt: getString(formData, "takenAt"),
				title,
				visibility,
			};

			await runAction(
				updatePhoto(id, input),
				"照片已更新。"
			);
		} else {
			if (uploadFiles.length === 0) {
				pushToast("请先选择照片。", true);
				return;
			}

			setIsPending(true);
			let successCount = 0;
			let failCount = 0;

			for (let i = 0; i < uploadFiles.length; i++) {
				const item = uploadFiles[i];

				setUploadFiles((prev) =>
					prev.map((f) => (f.id === item.id ? { ...f, status: "uploading", progress: 0 } : f))
				);

				const fileToUpload = item.compressed || item.file;
				try {
					const imageUrl = await uploadFile(
						fileToUpload,
						visibility === "private" ? "private" : "photo",
						(percent) => {
							setUploadFiles((prev) =>
								prev.map((f) => (f.id === item.id ? { ...f, progress: percent } : f))
							);
						}
					);

					const finalTitle = title.trim() || item.file.name.replace(/\.[^/.]+$/, "");

					const input = {
						description: getString(formData, "description"),
						imageUrl,
						location: getString(formData, "location"),
						sortOrder: getString(formData, "sortOrder"),
						takenAt: getString(formData, "takenAt"),
						title: finalTitle,
						visibility,
					};

					const res = await createPhoto(input);
					if (res.ok) {
						successCount++;
						setUploadFiles((prev) =>
							prev.map((f) => (f.id === item.id ? { ...f, status: "success" } : f))
						);
					} else {
						failCount++;
						setUploadFiles((prev) =>
							prev.map((f) => (f.id === item.id ? { ...f, status: "error" } : f))
						);
					}
				} catch (error) {
					console.error("Upload failed for file:", item.file.name, error);
					failCount++;
					setUploadFiles((prev) =>
						prev.map((f) => (f.id === item.id ? { ...f, status: "error" } : f))
					);
				}
			}

			setIsPending(false);

			if (successCount > 0) {
				pushToast(
					`照片上传成功！成功上传 ${successCount} 张` +
					(failCount > 0 ? `，失败 ${failCount} 张` : ""),
					false
				);
				form.reset();
				setTimeout(() => {
					setUploadFiles((prev) => prev.filter((f) => f.status !== "success"));
				}, 1500);
				router.refresh();
			} else {
				pushToast("所有照片上传均失败。", true);
			}
		}
	};

	const submitSettings = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const formData = new FormData(event.currentTarget);

		let heroImageUrl = getString(formData, "heroImageUrl");
		const heroImageFile = getFile(formData, "heroImage");
		if (heroImageFile) {
			try {
				heroImageUrl = await uploadFile(heroImageFile, "photo");
			} catch (error) {
				pushToast(error instanceof Error ? error.message : "Hero 图片上传失败。", true);
				return;
			}
		}

		await runAction(
			updateSettings({
				coupleNames: getString(formData, "coupleNames"),
				heroImageUrl,
				heroSubtitle: getString(formData, "heroSubtitle"),
				heroTitle: getString(formData, "heroTitle"),
				loveStartDate: getString(formData, "loveStartDate"),
				siteTitle: getString(formData, "siteTitle"),
			}),
			"站点设置已更新。"
		);
	};

	const submitLetter = async (event: FormEvent<HTMLFormElement>, id?: string) => {
		event.preventDefault();
		const form = event.currentTarget;
		const formData = new FormData(form);
		const title = getString(formData, "title");
		const content = getString(formData, "content");

		if (!validate([
			{ value: title, label: "标题" },
			{ value: content, label: "正文" },
		])) return;

		const input = {
			author: getString(formData, "author"),
			content,
			title,
			visibility: getString(formData, "visibility"),
			writtenAt: getString(formData, "writtenAt"),
		};
		await runAction(
			id ? updateLetter(id, input) : createLetter(input),
			id ? "情书已更新。" : "情书已添加。",
			id ? undefined : form
		);
	};

	const submitTimeline = async (event: FormEvent<HTMLFormElement>, id?: string) => {
		event.preventDefault();
		const form = event.currentTarget;
		const formData = new FormData(form);
		const title = getString(formData, "title");
		const eventDate = getString(formData, "eventDate");

		if (!validate([
			{ value: title, label: "标题" },
		])) return;

		const input = {
			description: getString(formData, "description"),
			eventDate,
			location: getString(formData, "location"),
			photoId: getString(formData, "photoId"),
			title,
			visibility: getString(formData, "visibility"),
		};
		await runAction(
			id ? updateTimelineEvent(id, input) : createTimelineEvent(input),
			id ? "时间线已更新。" : "时间线已添加。",
			id ? undefined : form
		);
	};

	const submitAnniversary = async (event: FormEvent<HTMLFormElement>, id?: string) => {
		event.preventDefault();
		const form = event.currentTarget;
		const formData = new FormData(form);
		const title = getString(formData, "title");
		const date = getString(formData, "date");

		if (!validate([
			{ value: title, label: "标题" },
			{ value: date, label: "日期" },
		])) return;

		const input = {
			date,
			description: getString(formData, "description"),
			isPrimary: formData.get("isPrimary") === "on",
			title,
			type: getString(formData, "type") || "annual",
		};
		await runAction(
			id ? updateAnniversary(id, input) : createAnniversary(input),
			id ? "纪念日已更新。" : "纪念日已添加。",
			id ? undefined : form
		);
	};

	return (
		<>
		<ToastContainer toasts={toasts} onDismiss={dismissToast} />
		<div className="flex border-t-4 border-ink dark:border-paper">
			{/* Sidebar */}
			<aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-ink/25 dark:border-paper/25 lg:flex">
				<div className="flex flex-1 flex-col overflow-y-auto py-8 pl-0 pr-8">
					<div className="mb-8">
						<p className="flex items-center gap-2 font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
							<LayoutDashboard className="size-3.5 text-rose" />
							Contents — 目录
						</p>
						<p className="mt-3 font-serif text-4xl font-light tracking-wide">
							编辑部
						</p>
						<p className="mt-2 font-serif text-sm font-light text-muted-foreground">
							今日出刊，逐栏打理。
						</p>
					</div>
					<nav className="border-t border-ink/70 dark:border-paper/50">
					{tabs.map((tab) => (
						<button
							className={`group flex w-full items-baseline gap-3 border-b border-ink/15 px-3 py-4 text-left transition-colors dark:border-paper/15 ${
								activeTab === tab.id
									? "bg-ink text-paper dark:bg-paper dark:text-ink"
									: "hover:bg-muted/60"
							}`}
							key={tab.id}
							onClick={() => setActiveTab(tab.id)}
							type="button"
						>
							<span className="font-mono text-caption tracking-[0.25em] text-rose">
								{tab.index}
							</span>
							<span className="font-serif text-xl font-light tracking-wide">{tab.label}</span>
							<span
								className={`ml-auto font-mono text-micro uppercase tracking-[0.2em] ${
									activeTab === tab.id ? "opacity-60" : "text-muted-foreground"
								}`}
							>
								{tab.en}
							</span>
							<span className="sr-only">{tab.icon}</span>
						</button>
					))}
					</nav>
				</div>

				{/* User info at sidebar bottom */}
				<div className="mt-auto border-t-2 border-ink py-6 pr-8 dark:border-paper">
					<div className="flex items-center gap-3">
						<div className="flex size-10 shrink-0 items-center justify-center border border-ink/30 text-rose dark:border-paper/30">
							<User className="size-4" />
						</div>
						<div className="min-w-0 flex-1">
							<p className="truncate font-serif text-lg font-light tracking-wide">{displayName}</p>
							<p className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
								Editor — Online
							</p>
						</div>
						<button
							className="shrink-0 border border-ink/25 p-2 text-muted-foreground transition-colors hover:border-rose hover:text-rose dark:border-paper/25"
							onClick={signOut}
							title="退出登录"
							type="button"
						>
							<LogOut className="size-3.5" />
						</button>
					</div>
				</div>
			</aside>

			{/* Main content */}
			<div className="flex-1 min-w-0">
				{/* Mobile bottom nav bar */}
				<nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t-2 border-ink bg-background/95 backdrop-blur-sm dark:border-paper lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
					{tabs.map((tab) => (
						<button
							className={`relative flex flex-1 flex-col items-center gap-0.5 px-1 py-2.5 transition-colors ${
								activeTab === tab.id ? "text-rose" : "text-foreground/50 hover:text-foreground"
							}`}
							key={tab.id}
							onClick={() => setActiveTab(tab.id)}
							type="button"
						>
							{activeTab === tab.id && (
								<span aria-hidden className="absolute inset-x-3 top-0 h-0.5 bg-rose" />
							)}
							<span className="font-mono text-micro tracking-[0.2em]">{tab.index}</span>
							<span className="font-serif text-sm tracking-wide">{tab.label}</span>
						</button>
					))}
				</nav>

				<div className="pb-28 pt-8 lg:pb-10 lg:pl-12 lg:pt-10">
					{/* Section masthead: numbered, oversized serif, ledger figure */}
					<div className="mb-12 flex items-end justify-between gap-6 border-b border-ink/70 pb-8 dark:border-paper/40 lg:mb-16">
						<div className="min-w-0">
							<p className="font-mono text-micro uppercase tracking-[0.35em] text-muted-foreground">
								<span className="text-rose">{currentTab.index}</span>
								{" — "}
								{currentTab.en}
							</p>
							<h1 className="mt-3 font-serif text-[clamp(2.75rem,7vw,5.5rem)] font-light leading-none tracking-wide">
								{currentTab.label}
							</h1>
						</div>
						<div className="flex shrink-0 flex-col items-end gap-3">
							<p className="font-serif text-5xl font-light leading-none tabular-nums sm:text-6xl">
								{String(tabCounts[activeTab]).padStart(2, "0")}
							</p>
							<p className="font-mono text-micro uppercase tracking-[0.3em] text-muted-foreground">
								Entries — 条目
							</p>
							<div className="flex items-center gap-2">
							{isPending && (
								<div className="flex items-center gap-1.5 text-xs text-muted-foreground lg:text-sm">
									<Loader2 className="size-3.5 animate-spin" />
									保存中…
								</div>
							)}
							{/* Mobile user + logout */}
							<div className="flex items-center gap-1.5 lg:hidden">
								<span className="max-w-[80px] truncate font-serif text-sm">{displayName}</span>
								<button
									className="border border-ink/25 p-1.5 text-muted-foreground transition-colors hover:border-rose hover:text-rose dark:border-paper/25"
									onClick={signOut}
									title="退出登录"
									type="button"
								>
									<LogOut className="size-3.5" />
								</button>
							</div>
							</div>
						</div>
					</div>

					{/* Tab panels */}
					{activeTab === "photos" && (
						<PhotosTab
							isPending={isPending}
							onDelete={runAction}
							onSubmit={submitPhoto}
							photos={photos}
							files={uploadFiles}
							onFilesChange={setUploadFiles}
							uploadFile={uploadFile}
						/>
					)}
					{activeTab === "letters" && (
						<LettersTab
							isPending={isPending}
							letters={letters}
							onDelete={runAction}
							onSubmit={submitLetter}
						/>
					)}
					{activeTab === "timeline" && (
						<TimelineTab
							isPending={isPending}
							onDelete={runAction}
							onSubmit={submitTimeline}
							photos={photos}
							timeline={timeline}
						/>
					)}
					{activeTab === "anniversaries" && (
						<AnniversariesTab
							anniversaries={anniversaries}
							isPending={isPending}
							onDelete={runAction}
							onSubmit={submitAnniversary}
						/>
					)}
					{activeTab === "settings" && (
						<SettingsTab
							isPending={isPending}
							onSubmit={submitSettings}
							settings={settings}
						/>
					)}
				</div>
		</div>
		</div>
		</>
	);
}

// ──────────────────────────────────────────────
// Photos Tab
// ──────────────────────────────────────────────

function PhotosTab({
	isPending,
	onDelete,
	onSubmit,
	photos,
	files,
	onFilesChange,
	uploadFile,
}: {
	isPending: boolean;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
	photos: MemoryPhoto[];
	files: UploadItem[];
	onFilesChange: (files: UploadItem[]) => void;
	uploadFile: (file: File, kind: string, onProgress?: (percent: number) => void) => Promise<string>;
}) {
	return (
		<div className="space-y-20">
			{/* Create Album */}
			<div className="border-t-2 border-ink pt-8 dark:border-paper">
				<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">新建相册</h2>
				<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={(e) => onSubmit(e)}>
					<input type="hidden" name="visibility" value="public" />
					<Field label="相册标题">
						<input className={inputClass} name="title" required placeholder="例如：千岛湖之旅" />
					</Field>
					<Field label="拍摄地点">
						<input className={inputClass} name="location" placeholder="在哪里拍的？" />
					</Field>
					<div className="md:col-span-2">
						<Field label="相册说明">
							<textarea className={textareaClass} name="description" placeholder="这个相册背后的故事…" />
						</Field>
					</div>
					<div className="md:col-span-2">
						<ImageUpload label="选择相册照片" name="image" multiple files={files} onChange={onFilesChange} />
					</div>
					<div className="md:col-span-2">
						<Button className={editorialButtonClass} disabled={isPending} type="submit">
							<Plus className="size-4" />
							创建相册
						</Button>
					</div>
				</form>
			</div>

			{/* Existing albums grouped by title */}
			{photos.length > 0 && (() => {
				const groupMap = new Map<string, MemoryPhoto[]>();
				for (const p of photos) {
					if (!groupMap.has(p.title)) groupMap.set(p.title, []);
					groupMap.get(p.title)!.push(p);
				}
				const groups = Array.from(groupMap.entries());
				return (
					<div className="border-t-2 border-ink pt-8 dark:border-paper">
						<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">
							已有相册 ({groups.length})
						</h2>
						<div className="border-t border-ink/20 dark:border-paper/20">
							{groups.map(([title, groupPhotos]) => (
								<AlbumItem
									key={title}
									albumTitle={title}
									photos={groupPhotos}
									isPending={isPending}
									onDelete={onDelete}
									uploadFile={uploadFile}
								/>
							))}
						</div>
					</div>
				);
			})()}
		</div>
	);
}

function AlbumItem({
	albumTitle,
	photos,
	isPending,
	onDelete,
	uploadFile,
}: {
	albumTitle: string;
	photos: MemoryPhoto[];
	isPending: boolean;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	uploadFile: (file: File, kind: string, onProgress?: (percent: number) => void) => Promise<string>;
}) {
	const [open, setOpen] = useState(false);
	const [pending, setPending] = useState(false);

	const coverPhoto = photos[0]; // 相册封面

	// 提交整个相册的更新
	const handleSaveAlbum = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);
		const title = getString(formData, "title");
		const location = getString(formData, "location");
		const description = getString(formData, "description");

		setPending(true);
		try {
			await onDelete(
				updateAlbum(albumTitle, { title, location, description }),
				"相册已更新。"
			);
		} finally {
			setPending(false);
		}
	};

	return (
		<div className="border-b border-ink/20 dark:border-paper/20">
			{/* 折叠头部 */}
			<button
				className="flex w-full items-center gap-5 px-1 py-6 text-left transition hover:bg-muted/50 sm:gap-8"
				onClick={() => setOpen((v) => !v)}
				type="button"
			>
				{coverPhoto?.thumbnailUrl || coverPhoto?.url ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						alt={albumTitle}
						className="size-20 shrink-0 border border-ink/20 object-cover dark:border-paper/20 sm:size-24"
						src={coverPhoto.thumbnailUrl ?? coverPhoto.url ?? ""}
					/>
				) : (
					<div className="flex size-20 shrink-0 items-center justify-center border border-dashed border-ink/30 bg-muted dark:border-paper/30 sm:size-24">
						<Plus className="size-5 text-muted-foreground" />
					</div>
				)}
				<div className="min-w-0 flex-1">
					<p className="truncate font-serif text-2xl font-light tracking-wide">{albumTitle}</p>
					<p className="mt-1.5 font-mono text-caption uppercase tracking-[0.2em] text-muted-foreground">
						<span>共 {photos.length} 张照片</span>
						{coverPhoto?.location && <span> · {coverPhoto.location}</span>}
					</p>
				</div>
				<span className="shrink-0 font-mono text-micro uppercase tracking-[0.3em] text-rose">{open ? "— 收起" : "+ 管理相册"}</span>
			</button>

			{open && (
				<div className="space-y-10 border-t border-dashed border-ink/25 py-8 dark:border-paper/25 lg:pl-32">
					{/* 编辑相册属性 */}
					<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={handleSaveAlbum}>
						<Field label="相册名称">
							<input className={inputClass} defaultValue={albumTitle} name="title" required />
						</Field>
						<Field label="拍摄地点">
							<input className={inputClass} defaultValue={coverPhoto?.location ?? ""} name="location" />
						</Field>
						<div className="md:col-span-2">
							<Field label="相册说明">
								<textarea
									className={textareaClass}
									defaultValue={coverPhoto?.description ?? ""}
									name="description"
								/>
							</Field>
						</div>
						<div className="flex gap-2 md:col-span-2">
							<Button className={editorialButtonClass} disabled={isPending || pending} type="submit">保存相册信息</Button>
							<Button
								className={editorialDangerClass}
								disabled={isPending || pending}
								onClick={() => onDelete(deleteAlbum(albumTitle), "相册已删除。")}
								type="button"
								variant="destructive"
							>
								<Trash2 className="size-4" />
								删除整个相册
							</Button>
						</div>
					</form>

					{/* 相册照片网格及管理 */}
					<div className="border-t border-ink/20 pt-8 dark:border-paper/20">
						<p className="mb-6 font-serif text-2xl font-light tracking-wide">相册照片管理</p>
						<div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
							{/* 单张照片展示和单独删除 */}
							{photos.map((photo) => (
								<div key={photo.id} className="group relative aspect-square overflow-hidden border border-ink/20 bg-muted dark:border-paper/20">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										alt={photo.title}
										className="h-full w-full object-cover"
										src={photo.thumbnailUrl ?? photo.url ?? ""}
									/>
									{/* 单张删除小红叉 */}
									<button
										className="absolute top-1 right-1 z-10 grid size-6 place-items-center rounded-full bg-red-500/90 text-white shadow hover:bg-red-600 transition duration-150 active:scale-90"
										onClick={() => onDelete(deletePhoto(photo.id), "照片已删除。")}
										type="button"
										title="删除照片"
									>
										<X className="size-3.5" />
									</button>
								</div>
							))}
							{/* 追加照片按钮 */}
							<AlbumAddPhotos
								albumTitle={albumTitle}
								albumLocation={coverPhoto?.location ?? undefined}
								albumDescription={coverPhoto?.description ?? undefined}
								uploadFile={uploadFile}
							/>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

function AlbumAddPhotos({
	albumTitle,
	albumLocation,
	albumDescription,
	uploadFile,
}: {
	albumTitle: string;
	albumLocation?: string;
	albumDescription?: string;
	uploadFile: (file: File, kind: string, onProgress?: (percent: number) => void) => Promise<string>;
}) {
	const [uploading, setUploading] = useState(false);
	const router = useRouter();

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const filesList = Array.from(e.target.files || []);
		if (filesList.length === 0) return;

		setUploading(true);
		try {
			for (const file of filesList) {
				const compressed = await compressAndConvertToWebp(file, 0.8, 1200);
				const imageUrl = await uploadFile(compressed, "photo");
				await createPhoto({
					title: albumTitle,
					imageUrl,
					location: albumLocation,
					description: albumDescription,
					visibility: "public",
				});
			}
			router.refresh();
		} catch (err) {
			alert(err instanceof Error ? err.message : "追加照片失败");
		} finally {
			setUploading(false);
		}
	};

	return (
		<label className="relative flex aspect-square cursor-pointer select-none flex-col items-center justify-center gap-1 border border-dashed border-ink/35 p-1 text-center transition hover:border-rose hover:text-rose dark:border-paper/35">
			<input
				type="file"
				multiple
				accept="image/*"
				className="hidden"
				onChange={handleFileChange}
				disabled={uploading}
			/>
			{uploading ? (
				<>
					<Loader2 className="size-4 animate-spin text-primary" />
					<span className="text-micro text-muted-foreground leading-tight">追加中...</span>
				</>
			) : (
				<>
					<Plus className="size-4 text-muted-foreground/75" />
					<span className="text-micro text-muted-foreground font-medium leading-tight">追加照片</span>
				</>
			)}
		</label>
	);
}

// ──────────────────────────────────────────────
// Letters Tab
// ──────────────────────────────────────────────

function LettersTab({
	isPending,
	letters,
	onDelete,
	onSubmit,
}: {
	isPending: boolean;
	letters: MemoryLetter[];
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
}) {
	return (
		<div className="space-y-20">
			<div className="border-t-2 border-ink pt-8 dark:border-paper">
				<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">写一封新情书</h2>
				<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={(e) => onSubmit(e)}>
					<input type="hidden" name="visibility" value="public" />
					<Field label="标题">
						<input className={inputClass} name="title" placeholder="信的题目" />
					</Field>
					<Field label="作者">
						<input className={inputClass} name="author" placeholder="写信的人" />
					</Field>
					<div className="md:col-span-2">
						<Field label="正文">
							<textarea className={textareaClass} name="content" placeholder="把想说的话写在这里…" style={{ minHeight: 200 }} />
						</Field>
					</div>
					<div className="md:col-span-2">
						<Button className={editorialButtonClass} disabled={isPending} type="submit">
							<Plus className="size-4" />
							添加情书
						</Button>
					</div>
				</form>
			</div>

			{letters.length > 0 && (
				<div className="border-t-2 border-ink pt-8 dark:border-paper">
					<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">已有情书 ({letters.length})</h2>
					<div className="border-t border-ink/20 dark:border-paper/20">
						{letters.map((letter) => (
							<LetterItem
								isPending={isPending}
								key={letter.id}
								letter={letter}
								onDelete={onDelete}
								onSubmit={onSubmit}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

function LetterItem({
	isPending,
	letter,
	onDelete,
	onSubmit,
}: {
	isPending: boolean;
	letter: MemoryLetter;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
}) {
	const [open, setOpen] = useState(false);
	return (
		<div className="border-b border-ink/20 dark:border-paper/20">
			<button
				className="flex w-full items-center gap-5 px-1 py-6 text-left transition hover:bg-muted/50 sm:gap-8"
				onClick={() => setOpen((v) => !v)}
				type="button"
			>
				<div className="flex size-12 shrink-0 items-center justify-center border border-ink/25 text-rose dark:border-paper/25">
					<PenLine className="size-4" />
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate font-serif text-2xl font-light tracking-wide">{letter.title}</p>
					<p className="mt-1.5 font-mono text-caption uppercase tracking-[0.2em] text-muted-foreground">
						{letter.author ? `${letter.author} · ` : ""}
						{letter.visibility === "public" ? "公开" : "私密"}
						{letter.createdBy ? ` · ${letter.createdBy} 创建` : ""}
					</p>
				</div>
				<span className="shrink-0 font-mono text-micro uppercase tracking-[0.3em] text-rose">{open ? "— 收起" : "+ 展开"}</span>
			</button>
			{open && (
				<form className="border-t border-dashed border-ink/25 py-8 dark:border-paper/25 lg:pl-20" onSubmit={(e) => onSubmit(e, letter.id)}>
					<div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
						<input type="hidden" name="visibility" value="public" />
						<input type="hidden" name="writtenAt" defaultValue={toDateInputValue(letter.writtenAt)} />
						<Field label="标题">
							<input className={inputClass} defaultValue={letter.title} name="title" />
						</Field>
						<Field label="作者">
							<input className={inputClass} defaultValue={letter.author ?? ""} name="author" />
						</Field>
						<div className="md:col-span-2">
							<Field label="正文">
								<textarea
									className={textareaClass}
									defaultValue={letter.content}
									name="content"
									style={{ minHeight: 200 }}
								/>
							</Field>
						</div>
						<div className="flex gap-2 md:col-span-2">
							<Button className={editorialButtonClass} disabled={isPending} type="submit">保存</Button>
							<Button
								className={editorialDangerClass}
								disabled={isPending}
								onClick={() => onDelete(deleteLetter(letter.id), "情书已删除。")}
								type="button"
								variant="destructive"
							>
								<Trash2 className="size-4" />
								删除
							</Button>
						</div>
					</div>
				</form>
			)}
		</div>
	);
}

// ──────────────────────────────────────────────
// Timeline Tab
// ──────────────────────────────────────────────

function TimelineTab({
	isPending,
	onDelete,
	onSubmit,
	photos,
	timeline,
}: {
	isPending: boolean;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
	photos: MemoryPhoto[];
	timeline: MemoryTimelineEvent[];
}) {
	const albumGroups: Record<string, string> = {};
	for (const p of photos) {
		if (p.title && !albumGroups[p.title]) {
			albumGroups[p.title] = p.id;
		}
	}

	const albumOptions = Object.entries(albumGroups).map(([title, photoId]) => (
		<option key={photoId} value={photoId}>
			{title}
		</option>
	));

	return (
		<div className="space-y-20">
			<div className="border-t-2 border-ink pt-8 dark:border-paper">
				<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">添加新事件</h2>
				<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={(e) => onSubmit(e)}>
					<input type="hidden" name="visibility" value="public" />
					<Field label="标题">
						<input className={inputClass} name="title" placeholder="发生了什么？" />
					</Field>
					<Field label="地点">
						<input className={inputClass} name="location" placeholder="在哪里？" />
					</Field>
					<Field label="关联主题相册">
						<select className={selectClass} name="photoId">
							<option value="">不关联</option>
							{albumOptions}
						</select>
					</Field>
					<Field label="说明">
						<textarea className={textareaClass} name="description" placeholder="更多细节…" />
					</Field>
					<div className="md:col-span-2">
						<Button className={editorialButtonClass} disabled={isPending} type="submit">
							<Plus className="size-4" />
							添加事件
						</Button>
					</div>
				</form>
			</div>

			{timeline.length > 0 && (
				<div className="border-t-2 border-ink pt-8 dark:border-paper">
					<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">已有事件 ({timeline.length})</h2>
					<div className="border-t border-ink/20 dark:border-paper/20">
						{timeline.map((event) => (
							<TimelineItem
								event={event}
								isPending={isPending}
								key={event.id}
								onDelete={onDelete}
								onSubmit={onSubmit}
								photoOptions={albumOptions}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

function TimelineItem({
	event,
	isPending,
	onDelete,
	onSubmit,
	photoOptions,
}: {
	event: MemoryTimelineEvent;
	isPending: boolean;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
	photoOptions: React.ReactNode;
}) {
	const [open, setOpen] = useState(false);
	return (
		<div className="border-b border-ink/20 dark:border-paper/20">
			<button
				className="flex w-full items-center gap-5 px-1 py-6 text-left transition hover:bg-muted/50 sm:gap-8"
				onClick={() => setOpen((v) => !v)}
				type="button"
			>
				<div className="flex size-12 shrink-0 items-center justify-center border border-ink/25 text-rose dark:border-paper/25">
					<Clock className="size-4" />
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate font-serif text-2xl font-light tracking-wide">{event.title}</p>
					<p className="mt-1.5 font-mono text-caption uppercase tracking-[0.2em] text-muted-foreground">
						{toDateInputValue(event.eventDate)}
						{event.location ? ` · ${event.location}` : ""}
						{event.createdBy ? ` · ${event.createdBy} 创建` : ""}
					</p>
				</div>
				<span className="shrink-0 font-mono text-micro uppercase tracking-[0.3em] text-rose">{open ? "— 收起" : "+ 展开"}</span>
			</button>
			{open && (
				<form className="border-t border-dashed border-ink/25 py-8 dark:border-paper/25 lg:pl-20" onSubmit={(e) => onSubmit(e, event.id)}>
					<div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
						<input type="hidden" name="visibility" value="public" />
						<input type="hidden" name="eventDate" defaultValue={toDateInputValue(event.eventDate)} />
						<Field label="标题">
							<input className={inputClass} defaultValue={event.title} name="title" />
						</Field>
						<Field label="地点">
							<input className={inputClass} defaultValue={event.location ?? ""} name="location" />
						</Field>
						<Field label="关联主题相册">
							<select className={selectClass} defaultValue={event.photoId ?? ""} name="photoId">
								<option value="">不关联</option>
								{photoOptions}
							</select>
						</Field>
						<Field label="说明">
							<textarea
								className={textareaClass}
								defaultValue={event.description ?? ""}
								name="description"
							/>
						</Field>
						<div className="flex gap-2 md:col-span-2">
							<Button className={editorialButtonClass} disabled={isPending} type="submit">保存</Button>
							<Button
								className={editorialDangerClass}
								disabled={isPending}
								onClick={() => onDelete(deleteTimelineEvent(event.id), "时间线事件已删除。")}
								type="button"
								variant="destructive"
							>
								<Trash2 className="size-4" />
								删除
							</Button>
						</div>
					</div>
				</form>
			)}
		</div>
	);
}

// ──────────────────────────────────────────────
// Anniversaries Tab
// ──────────────────────────────────────────────

function AnniversaryDateFields({
	defaultDate,
	defaultType,
}: {
	defaultDate?: string;
	defaultType?: string;
}) {
	const initialType = normalizeAnniversaryType(defaultType);
	const initialParts = parseAnniversaryMonthDay(defaultDate);
	const [selectedType, setSelectedType] = useState<string>(initialType);
	const [solarDate, setSolarDate] = useState(
		initialType === ANNIVERSARY_TYPE_LUNAR_ANNUAL ? "" : toDateInputValue(defaultDate)
	);
	const [lunarMonth, setLunarMonth] = useState(initialParts?.month ?? 1);
	const [lunarDay, setLunarDay] = useState(Math.min(initialParts?.day ?? 1, 30));
	const [isLeapMonth, setIsLeapMonth] = useState(initialParts?.isLeapMonth ?? false);
	const isLunar = selectedType === ANNIVERSARY_TYPE_LUNAR_ANNUAL;

	return (
		<>
			<Field label="日期类型">
				<select
					className={selectClass}
					name="type"
					onChange={(event) => setSelectedType(event.target.value)}
					value={selectedType}
				>
					{ANNIVERSARY_TYPE_OPTIONS.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			</Field>
			{isLunar ? (
				<>
					<input
						name="date"
						type="hidden"
						value={serializeLunarAnniversaryDate(lunarMonth, lunarDay, isLeapMonth)}
					/>
					<Field label="农历月份">
						<select
							className={selectClass}
							onChange={(event) => setLunarMonth(Number(event.target.value))}
							value={lunarMonth}
						>
							{LUNAR_MONTH_OPTIONS.map((month) => (
								<option key={month.value} value={month.value}>
									{month.label}
								</option>
							))}
						</select>
					</Field>
					<Field label="农历日期">
						<select
							className={selectClass}
							onChange={(event) => setLunarDay(Number(event.target.value))}
							value={lunarDay}
						>
							{LUNAR_DAY_OPTIONS.map((day, index) => (
								<option key={day} value={index + 1}>
									{day}
								</option>
							))}
						</select>
					</Field>
					<label className="flex h-11 items-center gap-2 self-end border-b border-ink/30 font-serif text-base tracking-wide dark:border-paper/30">
						<input
							checked={isLeapMonth}
							className="size-3.5 accent-primary"
							onChange={(event) => setIsLeapMonth(event.target.checked)}
							type="checkbox"
						/>
						<span>闰月</span>
					</label>
				</>
			) : (
				<Field label="日期">
					<input
						className={inputClass}
						name="date"
						onChange={(event) => setSolarDate(event.target.value)}
						type="date"
						value={solarDate}
					/>
				</Field>
			)}
		</>
	);
}

function AnniversariesTab({
	anniversaries,
	isPending,
	onDelete,
	onSubmit,
}: {
	anniversaries: MemoryAnniversary[];
	isPending: boolean;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
}) {
	return (
		<div className="space-y-20">
			<div className="border-t-2 border-ink pt-8 dark:border-paper">
				<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">添加纪念日</h2>
				<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={(e) => onSubmit(e)}>
					<input type="hidden" name="isPrimary" value="on" />
					<Field label="标题">
						<input className={inputClass} name="title" placeholder="叫什么名字？" />
					</Field>
					<AnniversaryDateFields />
					<div className="md:col-span-2">
						<Field label="说明">
							<textarea className={textareaClass} name="description" placeholder="这个日子的故事…" />
						</Field>
					</div>
					<div className="md:col-span-2">
						<Button className={editorialButtonClass} disabled={isPending} type="submit">
							<Plus className="size-4" />
							添加纪念日
						</Button>
					</div>
				</form>
			</div>

			{anniversaries.length > 0 && (
				<div className="border-t-2 border-ink pt-8 dark:border-paper">
					<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">已有纪念日 ({anniversaries.length})</h2>
					<div className="border-t border-ink/20 dark:border-paper/20">
						{anniversaries.map((item) => (
							<AnniversaryItem
								isPending={isPending}
								item={item}
								key={item.id}
								onDelete={onDelete}
								onSubmit={onSubmit}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
}

function AnniversaryItem({
	isPending,
	item,
	onDelete,
	onSubmit,
}: {
	isPending: boolean;
	item: MemoryAnniversary;
	onDelete: (action: Promise<ActionResult>, message: string) => Promise<void>;
	onSubmit: (event: FormEvent<HTMLFormElement>, id?: string) => Promise<void>;
}) {
	const [open, setOpen] = useState(false);
	const dateLabel = formatAnniversaryDisplayDate(item.date, item.type);
	const typeLabel = getAnniversaryTypeLabel(item.type);

	return (
		<div className="border-b border-ink/20 dark:border-paper/20">
			<button
				className="flex w-full items-center gap-5 px-1 py-6 text-left transition hover:bg-muted/50 sm:gap-8"
				onClick={() => setOpen((v) => !v)}
				type="button"
			>
				<div className="flex size-12 shrink-0 items-center justify-center border border-ink/25 text-rose dark:border-paper/25">
					<CalendarHeart className="size-4" />
				</div>
				<div className="min-w-0 flex-1">
					<p className="truncate font-serif text-2xl font-light tracking-wide">
						{item.title}
						{item.isPrimary && (
							<span className="ml-3 align-middle font-mono text-micro uppercase tracking-[0.3em] text-rose">— 主要</span>
						)}
					</p>
					<p className="mt-1.5 font-mono text-caption uppercase tracking-[0.2em] text-muted-foreground">
						{dateLabel} · {typeLabel}
						{item.createdBy ? ` · ${item.createdBy} 创建` : ""}
					</p>
				</div>
				<span className="shrink-0 font-mono text-micro uppercase tracking-[0.3em] text-rose">{open ? "— 收起" : "+ 展开"}</span>
			</button>
			{open && (
				<form className="border-t border-dashed border-ink/25 py-8 dark:border-paper/25 lg:pl-20" onSubmit={(e) => onSubmit(e, item.id)}>
					<div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
						<input type="hidden" name="isPrimary" value="on" />
						<Field label="标题">
							<input className={inputClass} defaultValue={item.title} name="title" />
						</Field>
						<AnniversaryDateFields defaultDate={item.date} defaultType={item.type} />
						<div className="md:col-span-2">
							<Field label="说明">
								<textarea
									className={textareaClass}
									defaultValue={item.description ?? ""}
									name="description"
								/>
							</Field>
						</div>
						<div className="flex gap-2 md:col-span-2">
							<Button className={editorialButtonClass} disabled={isPending} type="submit">保存</Button>
							<Button
								className={editorialDangerClass}
								disabled={isPending}
								onClick={() => onDelete(deleteAnniversary(item.id), "纪念日已删除。")}
								type="button"
								variant="destructive"
							>
								<Trash2 className="size-4" />
								删除
							</Button>
						</div>
					</div>
				</form>
			)}
		</div>
	);
}

// ──────────────────────────────────────────────
// Settings Tab
// ──────────────────────────────────────────────

function SettingsTab({
	isPending,
	onSubmit,
	settings,
}: {
	isPending: boolean;
	onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
	settings: SiteSettings;
}) {
	return (
		<div className="border-t-2 border-ink pt-8 dark:border-paper">
			<h2 className="mb-8 font-serif text-3xl font-light tracking-wide sm:text-4xl">站点基本信息</h2>
			<form className="grid gap-x-10 gap-y-8 sm:grid-cols-2" onSubmit={onSubmit}>
				<Field label="站点标题">
					<input className={inputClass} defaultValue={settings.siteTitle} name="siteTitle" />
				</Field>
				<Field label="两个人的名字">
					<input className={inputClass} defaultValue={settings.coupleNames} name="coupleNames" />
				</Field>
				<Field label="Hero 主标题">
					<input className={inputClass} defaultValue={settings.heroTitle} name="heroTitle" />
				</Field>
				<Field label="恋爱开始日期">
					<input
						className={inputClass}
						defaultValue={settings.loveStartDate}
						name="loveStartDate"
						type="date"
					/>
				</Field>
				<div className="md:col-span-2">
					<Field label="Hero 副标题">
						<textarea
							className={textareaClass}
							defaultValue={settings.heroSubtitle}
							name="heroSubtitle"
						/>
					</Field>
				</div>
				<div className="md:col-span-2">
					<input type="hidden" name="heroImageUrl" defaultValue={settings.heroImageUrl ?? ""} />
					<ImageUpload existingUrl={settings.heroImageUrl} label="Hero 图片" name="heroImage" />
				</div>
				<div className="md:col-span-2">
					<Button className={editorialButtonClass} disabled={isPending} type="submit">
						<Check className="size-4" />
						保存设置
					</Button>
				</div>
			</form>
		</div>
	);
}
