import type { ReactNode } from "react";

import { useChartProduct } from "../../lib/chart";
import { cn } from "../../lib/utils";

export interface ChartValueProps {
	children: ReactNode;
	/** Opens the chat about this number. A value with it takes the dotted underline. */
	onAsk?: () => void;
	/** Names the question for screen readers, e.g. "Ask about 41 escalated sessions" */
	askLabel?: string;
	className?: string;
}

/**
 * A number on a chart, in mono. One that opens the chat is a button with the
 * dotted underline; the rest are plain text.
 */
export function ChartValue({
	children,
	onAsk,
	askLabel,
	className,
}: ChartValueProps) {
	const product = useChartProduct();
	if (!onAsk)
		return (
			<span
				data-slot="chart-value"
				className={cn("font-mono tabular-nums", className)}
			>
				{children}
			</span>
		);
	return (
		<button
			type="button"
			data-slot="chart-value"
			aria-label={askLabel}
			onClick={onAsk}
			className={cn(
				"cursor-pointer rounded-xs font-mono tabular-nums underline decoration-dotted decoration-1 underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
				product === "kitaru"
					? "decoration-chart-focus-kitaru"
					: "decoration-chart-focus-zenml",
				className
			)}
		>
			{children}
		</button>
	);
}
