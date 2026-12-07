import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	ArrowUpRight,
	ChevronRight,
	Copy,
	GitCommitHorizontal,
} from "lucide-react";
import { expect, fn } from "storybook/test";

import { StatusMark } from "@zenml/hashi/components/StatusMark";
import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { Button } from "@zenml/hashi/primitives/button";

import { Property, PropertyList, type PropertyVariant } from "./PropertyList";

const variants: PropertyVariant[] = [
	"stacked",
	"inline",
	"panel",
	"card",
	"receipt",
	"meta",
	"profile",
];

const meta = {
	title: "Components/PropertyList",
	component: PropertyList,
	subcomponents: { Property },
	decorators: [
		(Story) => (
			<div className="bg-card p-4">
				<Story />
			</div>
		),
	],
	args: {
		variant: "inline",
		className: "flex w-96 flex-col gap-3",
		children: (
			<>
				<Property label="Pipeline" value="churn_scoring" />
				<Property label="Stack" value="gcp-prod" />
				<Property label="Orchestrator" value="Vertex AI" />
			</>
		),
	},
	argTypes: {
		variant: { control: "select", options: variants },
		children: { control: false },
	},
} satisfies Meta<typeof PropertyList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("term")).toHaveLength(3);
		await expect(canvas.getAllByRole("definition")).toHaveLength(3);
		await expect(canvas.getByText("Pipeline").closest("dl")).toHaveAttribute(
			"data-variant",
			"inline"
		);
	},
};

export const Variants: Story = {
	render: () => (
		<div className="grid grid-cols-2 gap-8">
			{variants.map((variant) => (
				<section key={variant} className="w-96">
					<h2 className="mb-3 text-title text-foreground capitalize">
						{variant}
					</h2>
					<PropertyList variant={variant} className="flex flex-col gap-2">
						<Property label="Stack" value="gcp-prod" />
						<Property label="Orchestrator" value="Vertex AI" />
					</PropertyList>
				</section>
			))}
		</div>
	),
};

export const ButtonRow: StoryObj<typeof Property> = {
	args: {
		as: "button",
		variant: "receipt",
		label: "Run",
		value: "churn_scoring #88",
		trailing: (
			<ChevronRight
				aria-hidden
				size={16}
				className="shrink-0 text-tertiary-foreground"
			/>
		),
		onClick: fn(),
	},
	render: (args) => (
		<div className="w-96 bg-card">
			<Property
				{...args}
				className="hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
			/>
		</div>
	),
	play: async ({ args, canvas, userEvent }) => {
		const row = canvas.getByRole("button", { name: "Run churn_scoring #88" });
		await userEvent.click(row);
		await expect(args.onClick).toHaveBeenCalledTimes(1);
		await userEvent.keyboard("{Enter}");
		await expect(args.onClick).toHaveBeenCalledTimes(2);
		await expect(canvas.queryAllByRole("term")).toHaveLength(0);
	},
};

export const VariantOverride: Story = {
	render: () => (
		<PropertyList variant="stacked" className="flex w-96 flex-col gap-4">
			<Property label="Pipeline" value="churn_scoring" />
			<Property variant="inline" label="Stack" value="gcp-prod" />
		</PropertyList>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Pipeline").parentElement).toHaveAttribute(
			"data-variant",
			"stacked"
		);
		await expect(canvas.getByText("Stack").parentElement).toHaveAttribute(
			"data-variant",
			"inline"
		);
		await expect(canvas.getAllByRole("term")).toHaveLength(2);
	},
};

export const LabelClassName: Story = {
	render: () => (
		<PropertyList variant="inline" className="flex w-96 flex-col gap-2">
			<Property label="Pipeline" value="churn_scoring" />
			<Property
				label="Stack"
				labelClassName="text-destructive-text"
				value="gcp-prod"
			/>
		</PropertyList>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Stack")).toHaveClass(
			"text-destructive-text"
		);
		await expect(canvas.getByText("Pipeline")).not.toHaveClass(
			"text-destructive-text"
		);
	},
};

export const Composed: Story = {
	render: () => (
		<section className="w-96 rounded-sm border border-border bg-card p-4">
			<h2 className="mb-4 text-title text-foreground">churn_scoring #88</h2>
			<PropertyList variant="stacked" className="grid grid-cols-2 gap-4">
				<Property
					label="Status"
					value={
						<>
							<StatusMark status="failed" />
							Failed
						</>
					}
				/>
				<Property label="Duration" value="2m 31s" />
				<Property label="Stack" value="gcp-prod" />
				<Property label="Orchestrator" value="Vertex AI" />
			</PropertyList>
		</section>
	),
};

// Copy is a decorative reference glyph; clipboard behavior belongs to the host.
const runId = (
	<>
		<span className="font-mono">8f3a2c1e</span>
		<Copy aria-hidden size={14} className="shrink-0 text-tertiary-foreground" />
	</>
);
const replay = (
	<>
		<span
			aria-hidden
			className="h-1 w-18 shrink-0 overflow-clip rounded-xs bg-border"
		>
			<span className="block h-full w-[65%] rounded-xs bg-primary" />
		</span>
		<span className="tabular-nums">31 of 48</span>
	</>
);

// Each width is the 1440 reference crop's width minus its 8px capture padding.
/** Plain values the row draws itself; rich values (the Composed story) go in as elements */
export const Values: Story = {
	args: {
		children: (
			<>
				<Property label="Mode" value="Stop on failure" />
				<Property label="Reason" value={null} />
				<Property
					label="Code path"
					value="/home/runner/work/churn/pipelines/training/run_training.py"
					mono
					copy
				/>
				<Property label="enable_cache" labelMono value={false} />
				<Property label="converged" labelMono value />
				<Property label="hidden_layers" labelMono value={[64, 32, 256]} mono />
				<Property
					label="ttl_seconds_after_finished"
					labelMono
					value={3600}
					mono
				/>
			</>
		),
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("None")).toBeVisible();
		await expect(canvas.getByText("No")).toBeVisible();
		await expect(canvas.getByText("Yes")).toBeVisible();
		await expect(canvas.getByText("64, 32, 256")).toBeVisible();
		await expect(
			canvas.getByText("ttl_seconds_after_finished")
		).toHaveAttribute("title", "ttl_seconds_after_finished");
		await expect(
			canvas.getByRole("button", { name: "Copy" })
		).toBeInTheDocument();
	},
};

/** `wrap` shows a plain value in full across lines instead of cut off on one */
export const Wrap: Story = {
	args: {
		variant: "card",
		className: "w-[360px]",
		children: (
			<>
				<Property
					label="Description"
					value="Retrains the churn model weekly on the latest billing and support data."
					wrap
				/>
				<Property
					label="Code path"
					value="/home/runner/work/churn/pipelines/training/run_training.py"
					mono
					copy
					wrap
				/>
				<Property
					variant="stacked"
					label="Artifact URI"
					value="gs://zenml-artifacts/churn_scoring/trained_model/14/2f6c1a9e-4b7d-4f1e-9c3a-8d2b5e7f0a11/model.pkl"
					mono
					copy
					wrap
				/>
			</>
		),
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText(/^Retrains the churn model/)).toHaveClass(
			"whitespace-pre-wrap"
		);
		const uri = canvas.getByText(/^gs:\/\/zenml-artifacts/);
		await expect(uri.scrollWidth).toBeLessThanOrEqual(uri.clientWidth);
	},
};

export const KaizenStacked: Story = {
	render: () => (
		<div data-crop="stacked" className="w-[190px] bg-card">
			<Property variant="stacked" label="Run ID" value={runId} />
		</div>
	),
};

export const KaizenInline: Story = {
	render: () => (
		<div data-crop="inline" className="w-[407px] bg-card">
			<Property
				variant="inline"
				label="Reason"
				value="Step score_customers failed"
				valueClassName="text-destructive"
			/>
		</div>
	),
};

export const KaizenPanel: Story = {
	render: () => (
		<div data-crop="panel" className="w-[391px] bg-card">
			<Property variant="panel" label="Replay" value={replay} />
		</div>
	),
};

export const KaizenCard: Story = {
	render: () => (
		<div
			data-crop="card"
			className="relative w-[405px] bg-card before:pointer-events-none before:absolute before:-inset-x-px before:-top-px before:bottom-0 before:rounded-t-lg before:border before:border-b-0 before:border-border"
		>
			<Property
				variant="card"
				label="Step ID"
				value="e41a07c2"
				valueClassName="font-mono"
				className="last:border-b"
			/>
		</div>
	),
};

export const KaizenReceipt: Story = {
	render: () => (
		<div
			data-crop="receipt"
			className="relative w-[718px] bg-card before:pointer-events-none before:absolute before:-inset-x-px before:-top-px before:bottom-0 before:rounded-t-lg before:border before:border-b-0 before:border-border"
		>
			<Property
				variant="receipt"
				as="button"
				label="Change"
				value="PR #412 · returns_agent/agent.py · +9 −2"
				trailing={
					<ArrowUpRight
						aria-hidden
						size={16}
						className="shrink-0 text-tertiary-foreground"
					/>
				}
			/>
		</div>
	),
};

export const KaizenMeta: Story = {
	render: () => (
		<div data-crop="meta" className="w-[355px] bg-card">
			<Property
				variant="meta"
				label="Type"
				value="pandas.DataFrame"
				valueClassName="font-mono"
			/>
		</div>
	),
};

export const KaizenStackedList: Story = {
	render: () => (
		<div data-crop="stacked-list" className="w-[832px] bg-card">
			<PropertyList
				variant="stacked"
				className="grid min-w-0 grid-cols-4 gap-x-6 gap-y-3"
			>
				<Property label="Run ID" value={runId} />
				<Property
					label="Author"
					value={
						<>
							<Avatar size="xs" aria-hidden>
								<AvatarFallback tint={3}>D</AvatarFallback>
							</Avatar>
							Dana Okafor
						</>
					}
				/>
				<Property
					label="Commit"
					value={
						<>
							<GitCommitHorizontal
								aria-hidden
								size={14}
								className="shrink-0 text-tertiary-foreground"
							/>
							<span className="font-mono">a41c9e2</span>
						</>
					}
				/>
				<Property label="Trigger" value="daily-churn · 06:00" />
				<Property label="Stack" value="gcp-prod" />
				<Property label="Orchestrator" value="Vertex AI" />
				<Property label="Started" value="Oct 7, 06:00 · 2m 31s" />
				<Property
					label="Snapshot"
					value="churn-daily v6"
					valueClassName="font-mono"
				/>
				<Property
					label="Tags"
					value={
						<Button
							variant="outline"
							size="xs"
							className="h-5 rounded-sm border-dashed border-input bg-transparent px-1.5 text-label font-normal text-tertiary-foreground shadow-none"
						>
							Add tag
						</Button>
					}
				/>
			</PropertyList>
		</div>
	),
};

export const KaizenPanelList: Story = {
	render: () => (
		<div data-crop="panel-list" className="w-[407px] bg-card">
			<PropertyList variant="panel" className="flex flex-col gap-2.5 px-2">
				<Property label="Replay" value={replay} />
			</PropertyList>
		</div>
	),
};

export const KaizenMetaList: Story = {
	render: () => (
		<div data-crop="meta-list" className="w-[377px] bg-card">
			<PropertyList variant="meta" className="flex flex-col gap-2 pl-5.5">
				<Property
					label="Type"
					value="pandas.DataFrame"
					valueClassName="font-mono"
				/>
				<Property label="Shape" value="1,284,330 rows × 41 columns" />
				<Property label="Size" value="412 MB" />
				<Property
					label="Produced by"
					value="build_features"
					valueClassName="font-mono"
				/>
			</PropertyList>
		</div>
	),
};
