import type { Meta, StoryObj } from "@storybook/react-vite";
import { Layers, Workflow } from "lucide-react";
import { expect } from "storybook/test";

import { StatusPill } from "@zenml/hashi/components/StatusPill";
import { StatusMark } from "@zenml/hashi/components/StatusMark";
import { Badge } from "@zenml/hashi/primitives/badge";

import { DetailHeading } from "./DetailHeading";

const meta = {
	title: "Components/Detail/DetailHeading",
	component: DetailHeading,
	parameters: { layout: "padded" },
	args: { icon: Workflow, name: "training_pipeline" },
	render: (args) => (
		<div className="w-[560px]">
			<DetailHeading {...args} />
		</div>
	),
} satisfies Meta<typeof DetailHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("heading", { name: "training_pipeline" })
		).toBeVisible();
	},
};

/** A drawer's title carries a copy button; page titles go without it */
export const CopyName: Story = {
	args: { copyName: true },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "Copy name" })
		).toBeVisible();
	},
};

/** `media` replaces the icon with the mark the resource's list row shows */
export const WithMedia: Story = {
	args: {
		icon: undefined,
		media: <StatusMark status="completed" label="Completed" size={16} />,
		name: "training_pipeline-2026_11_09-14_02_51",
	},
};

/** Long names truncate and keep the full name in a tooltip */
export const LongName: Story = {
	args: {
		icon: Layers,
		name: "gcp_vertex_production_stack_with_kubernetes_orchestrator_and_s3_artifact_store",
		copyName: true,
	},
};

/** Whatever sits beside the name, such as the run's status and version */
export const WithChildren: Story = {
	args: {
		icon: Workflow,
		name: "training_pipeline-2026_11_09-14_02_51",
		children: (
			<>
				<StatusPill variant="execution" status="running" label="Running" />
				<Badge variant="outline">v12</Badge>
			</>
		),
	},
};
