import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { StatusPill } from "./StatusPill";

const meta: Meta<typeof StatusPill> = {
	title: "Components/StatusPill",
	component: StatusPill,
	args: { label: "Working", tone: "neutral" },
};

export default meta;
type Story = StoryObj<typeof StatusPill>;

export const Default: Story = {};

export const Chat: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-2">
			<StatusPill tone="neutral" label="Working" />
			<StatusPill tone="attention" label="Needs you" />
			<StatusPill tone="error" label="Failed" />
			<StatusPill tone="neutral" label="Done" done />
		</div>
	),
};

export const ChatRelabel: Story = {
	render: function Render() {
		const [step, setStep] = useState(0);
		return (
			<div className="flex items-center gap-3">
				<StatusPill
					label={["Working", "Needs you", "Done"][step]}
					tone={step === 1 ? "attention" : "neutral"}
					done={step === 2}
				/>
				<Button variant="secondary" onClick={() => setStep((s) => (s + 1) % 3)}>
					Next status
				</Button>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Next status" }));
		await waitFor(() => {
			expect(canvas.getByRole("status")).toHaveTextContent("Needs you");
			expect(canvas.getByRole("status")).not.toHaveTextContent("Working");
		});
	},
};

export const Execution: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-2">
			<StatusPill variant="execution" status="completed" label="Completed" />
			<StatusPill variant="execution" status="failed" label="Failed" />
			<StatusPill variant="execution" status="running" label="Running" />
			<StatusPill variant="execution" status="queued" label="Queued" />
			<StatusPill variant="execution" status="cached" label="Cached" />
		</div>
	),
};

/** The remaining StatusMark states keep the neutral execution ground. */
export const OtherExecutionStates: Story = {
	render: () => (
		<div className="flex max-w-xl flex-wrap items-center gap-2">
			{(
				[
					"retrying",
					"initializing",
					"provisioning",
					"resuming",
					"stopping",
					"cancelling",
					"stopped",
					"cancelled",
					"skipped",
					"paused",
					"retried",
					"unknown",
					"pending",
				] as const
			).map((status) => (
				<StatusPill
					key={status}
					variant="execution"
					status={status}
					label={status.charAt(0).toUpperCase() + status.slice(1)}
				/>
			))}
		</div>
	),
};

export const Stage: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-2">
			<StatusPill variant="stage" tone="success" label="Production" />
			<StatusPill variant="stage" tone="warning" label="Staging" />
			<StatusPill variant="stage" tone="off" label="Archived" />
		</div>
	),
};

export const Dot: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-2">
			<StatusPill variant="dot" tone="active" label="Active" />
			<StatusPill variant="dot" tone="running" label="Running" />
			<StatusPill variant="dot" tone="stopped" label="Stopped" />
			<StatusPill variant="dot" tone="success" label="Allocated" />
			<StatusPill variant="dot" tone="info" label="Waiting" />
			<StatusPill variant="dot" tone="warning" label="Pending" />
			<StatusPill variant="dot" tone="error" label="Error" />
		</div>
	),
};

/** Model release metadata, as shown beside a production deployment. */
export const Composed: Story = {
	render: () => (
		<section className="flex flex-col gap-3 rounded-sm border border-border bg-card p-4">
			<div className="flex flex-wrap items-center gap-2">
				<h2 className="text-body font-medium text-foreground">
					Customer churn model
				</h2>
				<StatusPill variant="stage" tone="success" label="Production" />
			</div>
			<p className="text-label text-muted-foreground">
				Version 3 · Released by Maya Chen
			</p>
			<div className="flex flex-wrap items-center gap-2">
				<StatusPill variant="execution" status="completed" label="Completed" />
				<StatusPill variant="dot" tone="running" label="Running" />
			</div>
		</section>
	),
};

export const KaizenPills: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-2">
			<span data-crop="chat">
				<StatusPill tone="neutral" label="Working" />
			</span>
			<span data-crop="execution">
				<StatusPill variant="execution" status="completed" label="Completed" />
			</span>
			<span data-crop="stage">
				<StatusPill variant="stage" tone="warning" label="Staging" />
			</span>
			<span data-crop="dot">
				<StatusPill variant="dot" tone="active" label="Active" />
			</span>
		</div>
	),
};
