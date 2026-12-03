import { cn } from "@zenml/hashi/lib/utils";

export type ColumnChartDatum = { label: string; value: number };

export interface ColumnChartProps {
	data: ColumnChartDatum[];
	/** Names the chart for screen readers, e.g. the output's label */
	label: string;
	/** Turns a value into the text above its column. Defaults to `String`. */
	format?: (value: number) => string;
	className?: string;
}

const BAR_MAX = 90;

/**
 * One column per bin or category, its value above it and its label below (Paper 07 C2). A zero keeps a 2px stub so
 * the empty bin still reads as a bin.
 */
export function ColumnChart({
	data,
	label,
	format = String,
	className,
}: ColumnChartProps) {
	const max = Math.max(0, ...data.map((datum) => datum.value));
	return (
		<figure
			aria-label={label}
			data-slot="column-chart"
			className={cn(
				"border-border flex flex-col gap-3 rounded-lg border px-4 pt-3.5 pb-3",
				className
			)}
		>
			<ul className="flex h-28 shrink-0 items-end gap-2">
				{data.map((datum, index) => (
					<li
						key={index}
						className="flex h-full grow basis-0 flex-col items-center justify-end gap-1"
					>
						<span className="sr-only">{datum.label}: </span>
						<span className="font-mono text-label text-muted-foreground">
							{format(datum.value)}
						</span>
						<span
							aria-hidden
							className={cn(
								"w-full max-w-3.5 shrink-0 rounded-t-[2px]",
								datum.value > 0 ? "bg-keycap" : "bg-input"
							)}
							style={{
								height:
									datum.value > 0 && max > 0
										? Math.max(2, Math.round((datum.value / max) * BAR_MAX))
										: 2,
							}}
						/>
					</li>
				))}
			</ul>
			<div aria-hidden className="flex gap-2 border-t border-divider pt-2">
				{data.map((datum, index) => (
					<span
						key={index}
						className="min-w-0 grow basis-0 truncate text-center text-label text-tertiary-foreground"
					>
						{datum.label}
					</span>
				))}
			</div>
		</figure>
	);
}
