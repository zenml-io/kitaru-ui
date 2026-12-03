import { createContext, useContext } from "react";

/**
 * What every chart shares: colors by layer, the limits a chart holds before
 * it should become another chart, and how numbers are written. The rules
 * behind these are in CHARTS.md.
 */

/** Whose focus and ordered ramps a chart takes. */
export type ChartProduct = "kitaru" | "zenml";

/** Set once around a product's charts; Kitaru's is the default. */
export const ChartProductContext = createContext<ChartProduct>("kitaru");

export function useChartProduct(): ChartProduct {
	return useContext(ChartProductContext);
}

/**
 * What a mark means. `focus` is the one mark the chart is about and `context`
 * the stone marks around it; the rest are outcomes.
 */
export type ChartTone =
	| "neutral"
	| "good"
	| "warning"
	| "bad"
	| "focus"
	| "context";

/**
 * The color layer a chart's marks come from: `categories` for unordered
 * series, `meaning` for outcomes, `failures` when every mark is a failure
 * (largest darkest), `focus` for one mark over context, `ordered` for bins
 * and versions.
 */
export type ChartPalette =
	| "categories"
	| "meaning"
	| "failures"
	| "focus"
	| "ordered";

const CATEGORY_COUNT = 8;
const FAILURE_COUNT = 4;
const ORDERED_COUNT = 5;

/** A tone's fill. */
export function chartToneColor(tone: ChartTone, product: ChartProduct): string {
	if (tone === "focus") return `var(--chart-focus-${product})`;
	if (tone === "context") return "var(--chart-context)";
	return `var(--chart-${tone})`;
}

/**
 * The text color for a value that labels a focus mark, set on the card. A
 * label on a pale seq-1 chip takes `text-chart-focus-<product>-text` instead.
 */
export function chartFocusTextColor(product: ChartProduct): string {
	return `var(--chart-focus-${product}-label)`;
}

/** The fill of the `index`th of `count` unordered series. Fold past 8 first. */
export function chartCategoryColor(index: number): string {
	return `var(--chart-${(index % CATEGORY_COUNT) + 1})`;
}

/** The fill of the `rank`th largest failure, darkest first. */
export function chartFailureColor(rank: number): string {
	return `var(--chart-fail-${Math.min(rank, FAILURE_COUNT - 1) + 1})`;
}

/**
 * The fill of the `index`th of `count` ordered marks, lightest to darkest,
 * spread over the product's five steps.
 */
export function chartOrderedColor(
	index: number,
	count: number,
	product: ChartProduct
): string {
	const step =
		count <= 1
			? ORDERED_COUNT
			: Math.round((index / (count - 1)) * (ORDERED_COUNT - 1)) + 1;
	return `var(--chart-seq-${product}-${step})`;
}

/**
 * A mark's fill from its palette. A mark's own `tone` wins, so a `focus`
 * palette is context marks plus the ones toned `focus`.
 */
export function chartMarkColor({
	palette,
	index,
	count,
	tone,
	product,
}: {
	palette: ChartPalette;
	index: number;
	count: number;
	tone?: ChartTone;
	product: ChartProduct;
}): string {
	if (tone) return chartToneColor(tone, product);
	switch (palette) {
		case "categories":
			return chartCategoryColor(index);
		case "failures":
			return chartFailureColor(index);
		case "ordered":
			return chartOrderedColor(index, count, product);
		case "meaning":
			return chartToneColor("neutral", product);
		case "focus":
			return chartToneColor("context", product);
	}
}

/**
 * How much each chart holds. Past its limit a chart stops reading, so the
 * caller switches to the fallback named in CHARTS.md.
 */
export const chartLimits = {
	rankedBars: { rows: 8 },
	columns: { columns: 12 },
	donut: { minParts: 2, parts: 4 },
	splitBar: { segments: 4, minShare: 0.02 },
	stackedColumns: { segments: 3 },
	line: { series: 5 },
	dotPlot: { items: 8 },
	slopegraph: { items: 8 },
	failureMatrix: { rows: 6, columns: 6 },
	sankey: { stages: 3, nodes: 8 },
	smallMultiples: { panels: 6 },
	dotStrip: { dots: 100 },
	/** Below this total a share stays a count ("3 of 7"), never a percentage. */
	percent: { minTotal: 20 },
} as const;

export const CHART_OTHER_LABEL = "Other";

/**
 * Keeps the largest `max - 1` items and folds the rest into one, which goes
 * last. Items at or under `max` come back sorted, largest first.
 */
export function foldOther<T>(
	items: readonly T[],
	max: number,
	value: (item: T) => number,
	merge: (rest: readonly T[]) => T
): T[] {
	const sorted = [...items].sort((a, b) => value(b) - value(a));
	if (sorted.length <= max) return sorted;
	return [...sorted.slice(0, max - 1), merge(sorted.slice(max - 1))];
}

const count = new Intl.NumberFormat("en-US");

/** "1,840" */
export function formatChartCount(value: number): string {
	return count.format(value);
}

/** A ratio from 0 to 1 as a whole percentage: "14%". */
export function formatChartPercent(ratio: number): string {
	return `${Math.round(ratio * 100)}%`;
}

/** "41 of 214" */
export function formatChartShare(part: number, total: number): string {
	return `${formatChartCount(part)} of ${formatChartCount(total)}`;
}

/**
 * A part of a total the way a chart labels it: a count under the small-total
 * limit ("3 of 7"), a whole percentage past it ("14%").
 */
export function formatChartRate(part: number, total: number): string {
	if (total <= 0) return formatChartCount(part);
	return total < chartLimits.percent.minTotal
		? formatChartShare(part, total)
		: formatChartPercent(part / total);
}

/** A value's share of the largest, from 0 to 100, for a bar's length. */
export function chartExtent(value: number, max: number): number {
	if (max <= 0 || value <= 0) return 0;
	return Math.min(100, (value / max) * 100);
}

/**
 * On a chart's root: gives its marks a group to dim against. With
 * `chartMarkClass` on each mark, hovering or focusing one mark quiets the
 * others.
 */
export const chartGroupClass = "group/chart";

export const chartMarkClass =
	"transition-opacity duration-(--motion-feedback) group-has-[[data-chart-mark]:hover]/chart:opacity-40 group-has-[[data-chart-mark]:focus-visible]/chart:opacity-40 hover:opacity-100! focus-visible:opacity-100! motion-reduce:transition-none";

/** The focus ring a focusable mark takes. */
export const chartMarkFocusClass =
	"outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";
