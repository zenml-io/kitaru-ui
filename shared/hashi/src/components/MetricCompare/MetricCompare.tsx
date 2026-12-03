import { cn } from "@zenml/hashi/lib/utils";

export interface MetricCompareMetric {
	name: string;
	/** One value per version, in the order of `versions`. */
	values: (number | string)[];
	/** Which direction wins. Without it no value is emphasized. */
	better?: "lower" | "higher";
}

export interface MetricCompareProps {
	/** Column headings, one per compared version. */
	versions: string[];
	metrics: MetricCompareMetric[];
	/** Turns a raw value into its cell text. Defaults to `String`. */
	format?: (value: number | string, metric: MetricCompareMetric) => string;
	metricLabel?: string;
	className?: string;
}

/** Indexes of the winning values, or none when there is no winner to name. */
function findBestIndexes(metric: MetricCompareMetric): number[] {
	const { values, better } = metric;
	if (!better || values.length < 2) return [];
	const numbers = values.filter(
		(value): value is number => typeof value === "number"
	);
	if (numbers.length !== values.length || !numbers.every(Number.isFinite)) {
		return [];
	}
	const best = better === "lower" ? Math.min(...numbers) : Math.max(...numbers);
	if (numbers.every((value) => value === best)) return [];
	return numbers.flatMap((value, index) => (value === best ? [index] : []));
}

const cellBase = "border-muted border-b group-last/row:border-b-0";

/** Metrics side by side for two or more model versions, the better value in each row emphasized. */
export function MetricCompare({
	versions,
	metrics,
	format = String,
	metricLabel = "Metric",
	className,
}: MetricCompareProps) {
	return (
		<div
			data-slot="metric-compare"
			className={cn("border-border overflow-clip rounded-lg border", className)}
		>
			<table className="w-full table-fixed border-separate border-spacing-0">
				<thead>
					<tr className="h-8">
						<th
							scope="col"
							className="border-b border-border bg-secondary pl-3.5 text-left text-label font-normal text-tertiary-foreground"
						>
							{metricLabel}
						</th>
						{versions.map((version, index) => (
							<th
								key={version}
								scope="col"
								className={cn(
									"text-label text-tertiary-foreground bg-secondary border-border border-b text-left font-normal",
									index === versions.length - 1 ? "w-26 pr-3.5" : "w-22.5"
								)}
							>
								{version}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{metrics.map((metric) => {
						const best = findBestIndexes(metric);
						return (
							<tr key={metric.name} className="group/row h-10">
								<th
									scope="row"
									className={cn(
										cellBase,
										"text-body text-foreground pl-3.5 text-left font-mono font-normal"
									)}
								>
									{metric.name}
								</th>
								{metric.values.map((value, index) => (
									<td
										key={versions[index] ?? index}
										className={cn(
											cellBase,
											"text-body",
											index === versions.length - 1 && "pr-3.5",
											best.length === 0
												? "text-foreground"
												: best.includes(index)
													? "text-primary-text font-medium"
													: "text-muted-foreground"
										)}
									>
										{format(value, metric)}
									</td>
								))}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
