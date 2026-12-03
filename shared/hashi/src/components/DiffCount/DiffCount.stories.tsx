import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DiffCount } from "./DiffCount";

const meta = {
	title: "Components/DiffCount",
	component: DiffCount,
	args: { added: 9, removed: 2 },
} satisfies Meta<typeof DiffCount>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("+9")).toHaveClass("text-success-text");
		await expect(canvas.getByText("−2")).toHaveClass("text-destructive-text");
	},
};

export const OnlyAdded: Story = { args: { added: 48, removed: 0 } };
