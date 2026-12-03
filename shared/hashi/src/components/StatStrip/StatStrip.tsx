import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

import { chartFocusTextColor, useChartProduct } from "../../lib/chart";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { RollingNumber } from "../RollingNumber/RollingNumber";

export type StatStripTile = {
	label: string;
	/** A number, or the text to show as written ("14%", "250 ms") */
	value: number | string;
	/** Colors the number: `focus` is the product's focus color, `good` the success color */
	tone?: "default" | "focus" | "good";
	/** A phrase on hover or focus */
	hint?: string;
};

export interface StatStripProps {
	tiles: StatStripTile[];
	/** A line under the strip, e.g. where the numbers come from */
	footnote?: ReactNode;
	/** `sm` tightens the tiles for a small slot, such as a card's header */
	size?: "sm" | "md";
	className?: string;
}

/** A row of counts (Paper 02 H1, This week). A count that changes rolls to its new value. */
export function StatStrip({
	tiles,
	footnote,
	size = "md",
	className,
}: StatStripProps) {
	const product = useChartProduct();
	return (
		<div
			data-slot="stat-strip"
			className={cn("flex flex-col gap-3", className)}
		>
			<dl className="flex overflow-clip rounded-lg border border-border bg-card">
				{tiles.map((tile) => {
					const tileClass = cn(
						"flex min-w-0 grow basis-0 flex-col gap-1 border-muted not-last:border-r",
						size === "md" ? "px-5 py-4" : "px-3 py-2.5"
					);
					const content = (
						<>
							<dt className="truncate text-label text-muted-foreground">
								{tile.label}
							</dt>
							<dd
								className={cn(
									"font-medium text-foreground tabular-nums",
									// A small strip keeps its height in a card: one line, clipped.
									size === "md"
										? "text-2xl leading-8"
										: "overflow-clip text-xl leading-7 whitespace-nowrap",
									tile.tone === "good" && "text-success-text"
								)}
								style={
									tile.tone === "focus"
										? { color: chartFocusTextColor(product) }
										: undefined
								}
							>
								<RollingNumber value={String(tile.value)} />
							</dd>
						</>
					);
					if (!tile.hint)
						return (
							<div key={tile.label} className={tileClass}>
								{content}
							</div>
						);
					return (
						<Tooltip key={tile.label}>
							<TooltipTrigger
								render={<div tabIndex={0} className={tileClass} />}
							>
								{content}
							</TooltipTrigger>
							<TooltipContent side="bottom">{tile.hint}</TooltipContent>
						</Tooltip>
					);
				})}
			</dl>
			{footnote && (
				<p className="text-label text-faint-foreground">{footnote}</p>
			)}
		</div>
	);
}
