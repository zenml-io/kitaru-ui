import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import {
	StatusMark,
	StatusMarkFilter,
	type StatusMarkSize,
	type StatusMarkStatus,
} from "./StatusMark";

const statuses: { status: StatusMarkStatus; label: string }[] = [
	{ status: "completed", label: "Completed" },
	{ status: "failed", label: "Failed" },
	{ status: "running", label: "Running" },
	{ status: "retrying", label: "Retrying" },
	{ status: "initializing", label: "Initializing" },
	{ status: "provisioning", label: "Provisioning" },
	{ status: "resuming", label: "Resuming" },
	{ status: "stopping", label: "Stopping" },
	{ status: "cancelling", label: "Cancelling" },
	{ status: "stopped", label: "Stopped" },
	{ status: "cancelled", label: "Cancelled" },
	{ status: "cached", label: "Cached" },
	{ status: "skipped", label: "Skipped" },
	{ status: "paused", label: "Paused" },
	{ status: "retried", label: "Retried" },
	{ status: "queued", label: "Queued" },
	{ status: "unknown", label: "Unknown" },
	{ status: "pending", label: "Pending" },
];

const sizes: StatusMarkSize[] = [12, 14, 16];

const meta: Meta<typeof StatusMark> = {
	title: "Components/StatusMark",
	component: StatusMark,
	// Padded, not centered: centering can land a mark on a half pixel.
	parameters: { layout: "padded" },
	args: { status: "completed", label: "Completed", size: 14 },
	argTypes: {
		status: {
			control: "select",
			options: statuses.map(({ status }) => status),
		},
		size: { control: "inline-radio", options: sizes },
	},
};

export default meta;
type Story = StoryObj<typeof StatusMark>;

export const Default: Story = {};

/**
 * Every status at 12, 14 and 16 px. Running and retrying spin; reduced motion
 * stops them. Initializing, provisioning, stopping and cancelling draw three
 * bare dots. Under Kaizen, stopping and cancelling put the dots inside a ring;
 * initializing (dashed ring) and provisioning (dashed ring with a centre dot)
 * turn slowly in the muted ID colour.
 */
export const AllStatuses: Story = {
	render: () => (
		<div className="flex flex-col gap-2">
			{sizes.map((size) => (
				<div key={size} className="flex h-6 items-center gap-3">
					{statuses.map(({ status, label }) => (
						<StatusMark
							key={status}
							status={status}
							label={label}
							size={size}
						/>
					))}
					<span className="ml-2 text-xs text-muted-foreground">{size} px</span>
				</div>
			))}
		</div>
	),
};

/**
 * Beside its status word the mark is decorative, so it takes no label.
 */
export const WithStatusWord: Story = {
	render: () => (
		<ol className="flex w-64 flex-col text-sm">
			{(
				[
					["load_traces", "completed", "Completed"],
					["embed_queries", "cached", "Cached"],
					["write_scores", "running", "Running"],
					["publish_report", "pending", "Pending"],
				] as const
			).map(([step, status, word]) => (
				<li key={step} className="flex h-10 items-center gap-2">
					<StatusMark status={status} />
					<span className="font-mono text-xs text-foreground">{step}</span>
					<span className="ml-auto text-xs text-muted-foreground">{word}</span>
				</li>
			))}
		</ol>
	),
};

/**
 * Without its status word beside it, a labeled mark names the status on hover.
 * `tooltip={false}` turns that off where a hover card already names it.
 */
export const WithTooltip: Story = {
	args: { status: "running", label: "Running" },
	play: async ({ canvas, userEvent }) => {
		await userEvent.hover(canvas.getByRole("img", { name: "Running" }));
		await waitFor(() =>
			expect(
				document.querySelector('[data-slot="tooltip-content"]')
			).toHaveTextContent("Running")
		);
	},
};

/** In a list that filters by status, the row's mark is the control that sets the filter. */
export const Filter: Story = {
	render: () => (
		<StatusMarkFilter status="failed" label="Failed" onFilter={() => {}} />
	),
	play: async ({ canvas, userEvent }) => {
		await userEvent.hover(
			canvas.getByRole("button", { name: "Filter by Failed" })
		);
		await waitFor(() =>
			expect(
				document.querySelector('[data-slot="tooltip-content"]')
			).toHaveTextContent("Filter by Failed")
		);
	},
};
