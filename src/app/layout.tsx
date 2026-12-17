import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { FloatingWidgets } from "@/components/effects/floating-widgets";
import { SiteFooter } from "@/components/layout/site-footer";
const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const notoSerifSc = Noto_Serif_SC({
	variable: "--font-noto-serif-sc",
	weight: ["300", "400", "600"],
	preload: false,
	display: "swap",
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "我们的情书",
	description: "一个收藏故事、照片、纪念日和情书的情侣纪念网站。",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="zh-CN" suppressHydrationWarning>
			<head>
				<link rel="icon" href="/favicon.svg" type="image/svg+xml"></link>
			</head>
			<body className={`${geistSans.variable} ${geistMono.variable} ${notoSerifSc.variable} antialiased`}>
				<ThemeProvider
					attribute="class"
					defaultTheme="light"
					enableSystem={false}
					disableTransitionOnChange
				>
					<div className="min-h-screen bg-background text-foreground">
						<SiteHeader />
						<main className="min-h-[calc(100vh-8rem)]">
							{children}
						</main>
						<SiteFooter />
						<FloatingWidgets />
					</div>
				</ThemeProvider>
			</body>
		</html>
	);
}
