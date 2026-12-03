import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { ChartLabel } from "./ChartLabel";

const meta = {
	title: "Components/Charts/ChartLabel",
	component: ChartLabel,
	args: { children: "Policy check skipped" },
	decorators: [
		(Story) => (
			<div className="w-60 bg-card p-6 text-body font-medium text-foreground">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ChartLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Cut off, so hovering shows the full text */
export const Clipped: Story = {
	args: {
		children: "Policy check skipped before the refund was issued to the user",
	},
	play: async ({ canvasElement, args }) => {
		const label = within(canvasElement).getByText(String(args.children));
		await userEvent.hover(label);
		const body = within(canvasElement.ownerDocument.body);
		await expect(
			await body.findByRole("tooltip", {}, { timeout: 2000 })
		).toHaveTextContent(String(args.children));
	},
};
