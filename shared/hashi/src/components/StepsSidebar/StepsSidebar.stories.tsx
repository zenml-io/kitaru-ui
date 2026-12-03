import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloudIcon, ScanSearchIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { StepsSidebar } from "./StepsSidebar";

const onSelect = fn();

const meta = {
	title: "Components/StepsSidebar",
	component: StepsSidebar,
	decorators: [
		(Story) => (
			<div className="flex h-[360px]">
				<Story />
			</div>
		),
	],
	args: {
		icon: <CloudIcon />,
		title: "Deploy in your cloud",
		label: "Steps",
		steps: [
			{ id: "provider", label: "Provider", state: "done", onSelect },
			{ id: "configure", label: "Configure", state: "current" },
			{ id: "deploy", label: "Deploy", state: "pending" },
			{ id: "done", label: "Done", state: "pending" },
		],
	},
} satisfies Meta<typeof StepsSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await expect(
			canvas.getByText("Configure").closest("[aria-current='step']")
		).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Provider" }));
		await expect(onSelect).toHaveBeenCalled();
	},
};

export const AllDone: Story = {
	args: {
		steps: [
			{ id: "provider", label: "Provider", state: "done" },
			{ id: "configure", label: "Configure", state: "done" },
			{ id: "deploy", label: "Deploy", state: "done" },
			{ id: "done", label: "Done", state: "current" },
		],
	},
};

export const WithValues: Story = {
	args: {
		steps: [
			{
				id: "type",
				label: "Type",
				state: "done",
				value: "Orchestrator",
				onSelect,
			},
			{
				id: "flavor",
				label: "Flavor",
				state: "done",
				value: "Kubernetes",
				onSelect,
			},
			{ id: "configure", label: "Configure", state: "current" },
		],
	},
};

export const WithSubsteps: Story = {
	args: {
		icon: <ScanSearchIcon />,
		title: "Scan your cloud",
		steps: [
			{ id: "provider", label: "Provider", state: "done" },
			{ id: "connect", label: "Connect", state: "done" },
			{
				id: "resources",
				label: "Pick resources",
				state: "current",
				substeps: [
					{ id: "artifact-store", label: "Artifact store", state: "done" },
					{ id: "orchestrator", label: "Orchestrator", state: "current" },
					{
						id: "container-registry",
						label: "Container registry",
						state: "pending",
					},
				],
			},
			{ id: "done", label: "Done", state: "pending" },
		],
	},
};
