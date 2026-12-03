import { cn } from "@zenml/hashi/lib/utils";

export type ComparisonTableRow = {
	label: string;
	left: string | null;
	right: string | null;
	/** Marks the rows the comparison is about */
	important?: boolean;
};

export interface ComparisonTableProps {
	left: string;
	right: string;
	rows: ComparisonTableRow[];
	/** Heads the label column for screen readers */
	rowLabel?: string;
	/** Stands in for a value that was not recorded */
	missing?: string;
	className?: string;
}

const cell = "h-8 px-3 text-label";

/** Two sides compared row by row: a label, then each side's value in an 84px column (Paper 07 C3) */
export function ComparisonTable({
	left,
	right,
	rows,
	rowLabel = "Measure",
	missing = "—",
	className,
}: ComparisonTableProps) {
	const value = (text: string | null) =>
		text ?? (
			<span className="text-faint-foreground" aria-label="Not recorded">
				{missing}
			</span>
		);
	return (
		<div
			data-slot="comparison-table"
			className={cn("border-border overflow-clip rounded-lg border", className)}
		>
			<table className="w-full table-fixed border-separate border-spacing-0">
				<thead>
					<tr className="bg-secondary">
						<th scope="col" className={cn(cell, "border-border border-b pr-0")}>
							<span className="sr-only">{rowLabel}</span>
						</th>
						{[left, right].map((side, index) => (
							<th
								key={index}
								scope="col"
								className={cn(
									cell,
									"border-border text-tertiary-foreground border-b text-left font-medium",
									// 84px values; the left column's 12px padding is the gap between them
									index === 0 ? "w-24 pr-0 pl-3" : "w-27"
								)}
							>
								{side}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row, index) => (
						<tr key={index} className="group/row">
							<th
								scope="row"
								className={cn(
									cell,
									"border-divider text-foreground truncate border-b pr-0 text-left group-last/row:border-b-0",
									row.important ? "font-medium" : "font-normal"
								)}
							>
								{row.label}
							</th>
							<td
								className={cn(
									cell,
									"border-divider text-foreground border-b pr-0 text-left font-mono group-last/row:border-b-0"
								)}
							>
								{value(row.left)}
							</td>
							<td
								className={cn(
									cell,
									"border-divider text-foreground border-b text-left font-mono group-last/row:border-b-0"
								)}
							>
								{value(row.right)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
