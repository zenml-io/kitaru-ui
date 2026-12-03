import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DetailFallback } from "./DetailFallback";

const meta = {
	title: "Components/Detail/DetailFallback",
	component: DetailFallback,
	args: {
		title: "No logs",
		description: "This step didn’t write any logs, or they weren’t stored.",
	},
} satisfies Meta<typeof DetailFallback>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("No logs")).toBeVisible();
	},
};

export const NoVisualizations: Story = {
	args: {
		title: "No visualizations",
		description:
			"This artifact’s materializer doesn’t produce a visualization.",
	},
};

export const NoConfiguration: Story = {
	args: {
		title: "No configuration",
		description: "This run was started without a configuration file.",
	},
};

/** As a tab's body below the detail frame's tab row */
export const InTab: Story = {
	render: (args) => (
		<div className="w-[720px] rounded-md border border-border bg-card">
			<DetailFallback {...args} />
		</div>
	),
};
