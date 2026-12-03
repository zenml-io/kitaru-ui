import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { ChartValue } from "./ChartValue";

const meta = {
	title: "Components/Charts/ChartValue",
	component: ChartValue,
	args: { children: "158" },
	decorators: [
		(Story) => (
			<div className="bg-card p-6 text-body text-foreground">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ChartValue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** A number that opens the chat */
export const Ask: Story = {
	args: { onAsk: fn(), askLabel: "Ask about 158 resolved sessions" },
	play: async ({ canvas, args, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Ask about 158 resolved sessions" })
		);
		await expect(args.onAsk).toHaveBeenCalledOnce();
	},
};
