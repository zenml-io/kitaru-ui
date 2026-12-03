import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DetailLoading } from "./DetailLoading";

const meta = {
	title: "Components/Detail/DetailLoading",
	component: DetailLoading,
	parameters: { layout: "fullscreen" },
	args: { label: "Loading run" },
	render: (args) => (
		<div className="@container w-[960px] bg-card">
			<DetailLoading {...args} />
		</div>
	),
} satisfies Meta<typeof DetailLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `panel` stands in for any content that isn't a list */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("status", { name: "Loading run" })
		).toBeInTheDocument();
	},
};

/** `list` stands in for a tab whose content is a list */
export const List: Story = {
	args: { label: "Loading steps", variant: "list" },
};
