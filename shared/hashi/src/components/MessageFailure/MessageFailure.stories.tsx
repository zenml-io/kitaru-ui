import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { MessageFailure } from "./MessageFailure";

const meta = {
	title: "Components/MessageFailure",
	component: MessageFailure,
	args: {
		error: "Couldn't download escalations.csv from Slack",
		labels: { retry: "Retry", discard: "Discard" },
		onRetry: fn(() => new Promise((resolve) => setTimeout(resolve, 600))),
		onDiscard: fn(() => Promise.resolve()),
	},
} satisfies Meta<typeof MessageFailure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Retry" }));
		await expect(args.onRetry).toHaveBeenCalledOnce();
		await expect(
			canvas.getByRole("button", { name: "Discard" })
		).toBeDisabled();
	},
};
