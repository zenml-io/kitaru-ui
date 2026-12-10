/**
 * Helpers for the table review Storybook (`pnpm tables`), which renders every
 * product table from its real component with fixtures. Stories live beside
 * their table as `<Table>.review.stories.tsx` and are titled
 * `Table review/<Kitaru|ZenML|Pro|Kaizen>/<Table>`; the Storybook themes each
 * one from that product segment. Nothing here imports Storybook, so a story
 * typechecks in any package that depends on Hashi.
 */
import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Dates relative to when the Storybook loaded, so the stories never go stale. */
export const reviewDates = {
	now: () => new Date(),
	secondsAgo: (seconds: number) => new Date(Date.now() - seconds * 1000),
	minutesAgo: (minutes: number) => new Date(Date.now() - minutes * MINUTE),
	hoursAgo: (hours: number) => new Date(Date.now() - hours * HOUR),
	daysAgo: (days: number) => new Date(Date.now() - days * DAY),
	/** Oct 22 of last year, 14:05:33 local */
	lastYear: () => {
		const date = new Date();
		date.setFullYear(date.getFullYear() - 1, 9, 22);
		date.setHours(14, 5, 33, 0);
		return date;
	},
};

/** A UUID-shaped id that stays the same for the same seed. */
export function reviewId(seed: number) {
	const hex = (Math.imul(seed + 1, 2654435761) >>> 0)
		.toString(16)
		.padStart(8, "0");
	return `${hex}-4f1c-8a2b-9d3e-${hex}${hex.slice(0, 4)}`;
}

export type ReviewWidth = "page" | "narrow";

const WIDTHS: Record<ReviewWidth, string> = {
	page: "w-[1280px]",
	narrow: "w-[560px]",
};

/**
 * The page column a list sits in: a card that scrolls both ways, as the
 * product shells draw it, at page width or narrow enough to overflow. A table
 * that draws its own card takes `frame="none"`, so it is not boxed twice.
 */
export function ReviewFrame({
	width = "page",
	frame = "card",
	children,
}: {
	width?: ReviewWidth;
	frame?: ReviewFrameKind;
	children: ReactNode;
}) {
	return (
		<div
			className={cn(
				"@container max-h-[calc(100vh-2rem)] max-w-full overflow-auto",
				frame === "card" && "rounded-lg border border-border bg-card",
				WIDTHS[width]
			)}
		>
			{children}
		</div>
	);
}

export type ReviewFrameKind = "card" | "none";

/** A story without Storybook's types; its export name names it. */
export type ReviewStory = { render: () => ReactNode };

/** The table at page width. */
export function pageStory(
	table: () => ReactNode,
	frame?: ReviewFrameKind
): ReviewStory {
	return {
		render: () => <ReviewFrame frame={frame}>{table()}</ReviewFrame>,
	};
}

/** The same table in a frame narrow enough to overflow sideways. */
export function narrowStory(
	table: () => ReactNode,
	frame?: ReviewFrameKind
): ReviewStory {
	return {
		render: () => (
			<ReviewFrame width="narrow" frame={frame}>
				{table()}
			</ReviewFrame>
		),
	};
}

/** The default export of a review story file. */
export type ReviewMeta = {
	title: `Table review/${"Kitaru" | "ZenML" | "Pro" | "Kaizen"}/${string}`;
};
