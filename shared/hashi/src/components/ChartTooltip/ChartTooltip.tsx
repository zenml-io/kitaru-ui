"use client";

import type { ReactElement, ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import { cn } from "../../lib/utils";
import { TooltipPortal } from "../../primitives/tooltip/tooltip";

export type ChartTooltipRow = {
	label: string;
	value: ReactNode;
	/** A CSS color, from `lib/chart`. A row without one has no swatch. */
	color?: string;
};

export interface ChartTooltipProps {
	/** The mark: one element that takes hover and focus */
	children: ReactElement<Record<string, unknown>>;
	title: ReactNode;
	rows: ChartTooltipRow[];
	side?: "top" | "bottom" | "left" | "right";
	align?: "start" | "center" | "end";
	sideOffset?: number;
	/** Holds the card open, for stories and screenshots */
	open?: boolean;
	className?: string;
}

/**
 * The card a chart mark shows on hover or focus: what the mark is, then one
 * row per number behind it. For a single phrase use the plain `Tooltip`.
 */
export function ChartTooltip({
	children,
	title,
	rows,
	side = "bottom",
	align = "center",
	sideOffset = 6,
	open,
	className,
}: ChartTooltipProps) {
	return (
		<TooltipPrimitive.Root data-slot="chart-tooltip" open={open}>
			<TooltipPrimitive.Trigger
				data-slot="chart-tooltip-trigger"
				data-tooltip-trigger=""
				render={children}
			/>
			<TooltipPortal>
				<TooltipPrimitive.Positioner
					side={side}
					align={align}
					sideOffset={sideOffset}
					collisionPadding={8}
					className="z-50"
				>
					<TooltipPrimitive.Popup
						data-slot="chart-tooltip-content"
						className={cn(
							"animate-in fade-in-0 zoom-in-95 data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95 flex w-max max-w-xs min-w-32 origin-(--transform-origin) flex-col gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-label motion-reduce:animate-none",
							className
						)}
					>
						<span className="font-medium text-foreground">{title}</span>
						{rows.map((row) => (
							<span
								key={row.label}
								className="flex items-center justify-between gap-4"
							>
								<span
									className={cn(
										"flex items-center gap-1.5",
										!row.color && rows.some((other) => other.color) && "pl-4"
									)}
								>
									{row.color && (
										<span
											aria-hidden
											className="size-2.5 shrink-0 rounded-xs"
											style={{ backgroundColor: row.color }}
										/>
									)}
									<span className="text-muted-foreground">{row.label}</span>
								</span>
								<span className="font-mono font-medium text-foreground tabular-nums">
									{row.value}
								</span>
							</span>
						))}
					</TooltipPrimitive.Popup>
				</TooltipPrimitive.Positioner>
			</TooltipPortal>
		</TooltipPrimitive.Root>
	);
}
