import { ChartLabel } from "../ChartLabel/ChartLabel";
import type { ReactNode } from "react";

import { chartLimits } from "../../lib/chart";
import { cn } from "../../lib/utils";

export type SmallMultiplesPanel = {
	label: string;
	content: ReactNode;
};

export interface SmallMultiplesProps {
	label: string;
	/** At most 6 (`chartLimits.smallMultiples`): with more, filter first. */
	panels: SmallMultiplesPanel[];
	columns?: 2 | 3;
	className?: string;
}

/** The same chart repeated per item. The caller gives every panel the same scale. */
export function SmallMultiples({
	label,
	panels,
	columns = 2,
	className,
}: SmallMultiplesProps) {
	return (
		<figure
			aria-label={label}
			data-slot="small-multiples"
			className={cn(
				"grid gap-x-12 gap-y-10",
				columns === 2 ? "grid-cols-2" : "grid-cols-3",
				className
			)}
		>
			{panels.slice(0, chartLimits.smallMultiples.panels).map((panel) => (
				<div key={panel.label} className="flex min-w-0 flex-col gap-2">
					<ChartLabel className="font-mono text-body font-medium tracking-tight text-foreground">
						{panel.label}
					</ChartLabel>
					{panel.content}
				</div>
			))}
		</figure>
	);
}
