import { cascadeDelay } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

export interface FailedRunTableRow {
	/** "training_pipeline #412" */
	run: string;
	/** Where and why it stopped: "evaluate · OOMKilled" */
	where: string;
	/** "Oct 12" */
	when: string;
}

/**
 * The failed runs a bot's reply is about (Paper Onboarding H5): a red dot, the run and its step in mono, the day.
 * With `live` the rows rise in one after another and each dot pops as its row lands.
 */
export function FailedRunTable({
	label,
	rows,
	live,
	className,
}: {
	label: string;
	rows: FailedRunTableRow[];
	/** The reply just arrived, so the rows play their entrance */
	live?: boolean;
	className?: string;
}) {
	return (
		<ul
			data-slot="failed-run-table"
			aria-label={label}
			data-arrival="cascade"
			data-live={live || undefined}
			className={cn(
				"border-border divide-divider flex flex-col divide-y overflow-clip rounded-lg border",
				className
			)}
		>
			{rows.map((row, index) => (
				<li key={row.run} className="flex h-8 min-w-0 items-center gap-3 px-3">
					<span
						aria-hidden
						data-arrival-mark="pop"
						data-live={live || undefined}
						style={{ animationDelay: `${cascadeDelay(index) + 0.12}s` }}
						className="size-2 shrink-0 rounded-full bg-destructive"
					/>
					<span className="min-w-0 grow truncate font-mono text-label text-foreground">
						{row.run}
					</span>
					<span className="truncate font-mono text-label text-muted-foreground-text @max-md:hidden">
						{row.where}
					</span>
					<span className="w-12 shrink-0 text-right text-label text-tertiary-foreground">
						{row.when}
					</span>
				</li>
			))}
		</ul>
	);
}
