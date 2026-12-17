"use client";

import dynamic from "next/dynamic";

const FloatingHeart = dynamic(
	() => import("@/components/effects/floating-heart").then((m) => m.FloatingHeart),
	{ ssr: false },
);
const DeskPet = dynamic(
	() => import("@/components/effects/desk-pet").then((m) => m.DeskPet),
	{ ssr: false },
);

export function FloatingWidgets() {
	return (
		<>
			<FloatingHeart />
			<DeskPet />
		</>
	);
}
