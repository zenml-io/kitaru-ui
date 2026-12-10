import type { Meta, StoryObj } from "@storybook/react-vite";
import { Layers, Workflow } from "lucide-react";

import { TableReference } from "./TableReference";

const meta = {
	title: "Components/TableReference",
	component: TableReference,
	parameters: { layout: "padded" },
	args: { children: "training_pipeline", icon: <Workflow aria-hidden /> },
} satisfies Meta<typeof TableReference>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Linked: Story = {
	args: {
		children: "default",
		icon: <Layers aria-hidden />,
		render: <a href="#stack" />,
	},
};

export const Truncated: Story = {
	render: (args) => (
		<div className="w-40 text-xs">
			<TableReference {...args}>
				customer-support-retrieval-evaluation-pipeline
			</TableReference>
		</div>
	),
};
