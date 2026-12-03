import type { Meta, StoryObj } from "@storybook/react-vite";

import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableFooter,
	TableHead,
	TableHeader,
	TableRow,
} from "./table";

const meta: Meta<typeof Table> = {
	title: "Primitives/Table",
	component: Table,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=158-23",
		},
	},
};

export default meta;
type Story = StoryObj<typeof Table>;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const RUNS = [
	{
		name: "training_pipeline",
		runId: "run-3f2a81",
		status: "Completed",
		stack: "zenml-eu-central",
		duration: "2m 14s",
	},
	{
		name: "feature_engineering",
		runId: "run-9b1c44",
		status: "Running",
		stack: "zenml-eu-central",
		duration: "5m 18s",
	},
	{
		name: "batch_inference",
		runId: "run-c7d4e9",
		status: "Failed",
		stack: "zenml-us-east",
		duration: "45s",
	},
	{
		name: "drift_detection",
		runId: "run-e210ab",
		status: "Completed",
		stack: "research-sandbox",
		duration: "1m 02s",
	},
];

const STEP_METRICS = [
	{
		step: "load_dataset",
		model: "-",
		calls: "0",
		tokens: "0",
		cost: "$0.00",
		p95: "1.2s",
	},
	{
		step: "chunk_documents",
		model: "-",
		calls: "0",
		tokens: "0",
		cost: "$0.00",
		p95: "3.8s",
	},
	{
		step: "embed_corpus",
		model: "text-embedding-3-large",
		calls: "412",
		tokens: "1,204,318",
		cost: "$0.16",
		p95: "9.4s",
	},
	{
		step: "build_index",
		model: "-",
		calls: "0",
		tokens: "0",
		cost: "$0.00",
		p95: "14.6s",
	},
	{
		step: "generate_answers",
		model: "claude-sonnet-4-5",
		calls: "96",
		tokens: "388,402",
		cost: "$2.91",
		p95: "6.1s",
	},
	{
		step: "grade_answers",
		model: "claude-haiku-4-5",
		calls: "96",
		tokens: "121,330",
		cost: "$0.34",
		p95: "2.2s",
	},
	{
		step: "aggregate_scores",
		model: "-",
		calls: "0",
		tokens: "0",
		cost: "$0.00",
		p95: "0.8s",
	},
	{
		step: "publish_report",
		model: "-",
		calls: "0",
		tokens: "0",
		cost: "$0.00",
		p95: "0.4s",
	},
];

// ---------------------------------------------------------------------------
// Default — composed static table with header, body, and caption
// ---------------------------------------------------------------------------

export const Default: Story = {
	render: () => (
		<div className="rounded-lg border bg-card">
			<Table>
				<TableCaption>Recent pipeline runs for zenml-eu-central.</TableCaption>
				<TableHeader>
					<TableRow>
						<TableHead>Pipeline</TableHead>
						<TableHead>Run ID</TableHead>
						<TableHead>Status</TableHead>
						<TableHead>Stack</TableHead>
						<TableHead>Duration</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{RUNS.map((run) => (
						<TableRow key={run.runId}>
							<TableCell className="font-medium text-foreground">
								{run.name}
							</TableCell>
							<TableCell className="font-mono text-xs text-muted-foreground">
								{run.runId}
							</TableCell>
							<TableCell>{run.status}</TableCell>
							<TableCell className="text-muted-foreground">
								{run.stack}
							</TableCell>
							<TableCell className="tabular-nums">{run.duration}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	),
};

// ---------------------------------------------------------------------------
// Dense — data-heavy variation with compact rows, mono numerals, and a footer
// ---------------------------------------------------------------------------

/**
 * Cost-style metrics table: compact `py-2` cells, tabular
 * numerals, and a `TableFooter` totals row.
 */
export const Dense: Story = {
	render: () => (
		<div className="rounded-lg border bg-card">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Step</TableHead>
						<TableHead>Model</TableHead>
						<TableHead>Calls</TableHead>
						<TableHead>Tokens</TableHead>
						<TableHead>Cost</TableHead>
						<TableHead>p95 latency</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{STEP_METRICS.map((metric) => (
						<TableRow key={metric.step}>
							<TableCell className="py-2 font-mono text-xs font-medium text-foreground">
								{metric.step}
							</TableCell>
							<TableCell className="py-2 font-mono text-xs text-muted-foreground">
								{metric.model}
							</TableCell>
							<TableCell className="py-2 font-mono text-xs tabular-nums">
								{metric.calls}
							</TableCell>
							<TableCell className="py-2 font-mono text-xs tabular-nums">
								{metric.tokens}
							</TableCell>
							<TableCell className="py-2 font-mono text-xs tabular-nums">
								{metric.cost}
							</TableCell>
							<TableCell className="py-2 font-mono text-xs tabular-nums">
								{metric.p95}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
				<TableFooter>
					<TableRow>
						<TableCell className="py-2" colSpan={2}>
							Total
						</TableCell>
						<TableCell className="py-2 font-mono text-xs tabular-nums">
							604
						</TableCell>
						<TableCell className="py-2 font-mono text-xs tabular-nums">
							1,714,050
						</TableCell>
						<TableCell className="py-2 font-mono text-xs tabular-nums">
							$3.41
						</TableCell>
						<TableCell className="py-2" />
					</TableRow>
				</TableFooter>
			</Table>
		</div>
	),
};
