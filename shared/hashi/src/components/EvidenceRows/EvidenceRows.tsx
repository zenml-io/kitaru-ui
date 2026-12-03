import { useState, type ReactElement } from "react";
import { useRender } from "@base-ui/react/use-render";

import { useChartProduct } from "../../lib/chart";
import { cn } from "../../lib/utils";
import { Badge } from "../../primitives/badge/badge";
import { Button } from "../../primitives/button/button";
import { StatusMark, type StatusMarkStatus } from "../StatusMark/StatusMark";

export type EvidenceRow = {
	id: string;
	/** The text shown, in mono; usually the id */
	title: string;
	/** The caller's router link element; the title renders inside it */
	link?: ReactElement;
	hint?: string;
	verdict?: {
		label: string;
		tone: "good" | "bad" | "neutral";
		/** The icon; defaults to the tone's */
		status?: StatusMarkStatus;
	};
	note?: string;
};

export interface EvidenceRowsProps {
	/** Names the list for screen readers */
	label: string;
	rows: EvidenceRow[];
	className?: string;
}

const VERDICT = {
	good: { variant: "success", status: "completed" },
	bad: { variant: "destructive", status: "failed" },
	neutral: { variant: "neutral", status: "skipped" },
} as const;

function EvidenceTitle({ row }: { row: EvidenceRow }) {
	const product = useChartProduct();
	const linked = useRender({
		render: row.link ?? <span />,
		props: {
			children: row.title,
			className: cn(
				"max-w-1/2 shrink-0 truncate font-mono font-medium tracking-tight text-body text-foreground",
				row.link &&
					cn(
						"rounded-xs underline decoration-dotted decoration-1 underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
						product === "kitaru"
							? "decoration-chart-focus-kitaru"
							: "decoration-chart-focus-zenml"
					)
			),
		},
	});
	return linked;
}

/** Rows shown before the "Show more" toggle */
const COLLAPSED_ROWS = 3;

/** One row per session or run: its id as a link, an optional hint, and its verdict. */
export function EvidenceRows({ label, rows, className }: EvidenceRowsProps) {
	const [expanded, setExpanded] = useState(false);
	const collapsible = rows.length > COLLAPSED_ROWS;
	const visible = expanded ? rows : rows.slice(0, COLLAPSED_ROWS);
	return (
		<figure
			aria-label={label}
			data-slot="evidence-rows"
			className={cn("m-0", className)}
		>
			<ul className="m-0 flex list-none flex-col p-0">
				{visible.map((row) => (
					<li
						key={row.id}
						className="flex min-h-10 items-center gap-3 border-b border-divider last:border-b-0"
					>
						<EvidenceTitle row={row} />
						{row.hint && (
							<span className="shrink-0 rounded-sm bg-muted px-1.5 text-label text-muted-foreground-text">
								{row.hint}
							</span>
						)}
						{row.note && (
							<span className="min-w-0 flex-1 py-2 text-label wrap-anywhere text-muted-foreground-text">
								{row.note}
							</span>
						)}
						{row.verdict && (
							<Badge
								variant={VERDICT[row.verdict.tone].variant}
								emphasis="light"
								radius="sm"
								size="xs"
								className="ml-auto shrink-0"
							>
								<StatusMark
									status={
										row.verdict.status ?? VERDICT[row.verdict.tone].status
									}
									size={12}
									className="text-current"
								/>
								{row.verdict.label}
							</Badge>
						)}
					</li>
				))}
			</ul>
			{collapsible && (
				<Button
					size="sm"
					variant="ghost"
					aria-expanded={expanded}
					onClick={() => setExpanded(!expanded)}
					className="mt-1 -ml-1.5 h-6 px-1.5 text-xs font-medium text-primary-text"
				>
					{expanded ? "Show less" : "Show more"}
				</Button>
			)}
		</figure>
	);
}
