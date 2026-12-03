import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { LoadFailed } from "./LoadFailed";

const meta = {
	title: "Components/LoadFailed",
	component: LoadFailed,
	args: {
		title: "Couldn’t load bots.",
		body: "The server didn’t respond.",
		labels: { retry: "Retry" },
		onRetry: fn(() => new Promise((resolve) => setTimeout(resolve, 600))),
	},
} satisfies Meta<typeof LoadFailed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		const retry = canvas.getByRole("button", { name: "Retry" });
		await userEvent.click(retry);
		await expect(args.onRetry).toHaveBeenCalledOnce();
		await expect(retry).toBeDisabled();
	},
};

export const TitleOnly: Story = {
	args: { body: undefined },
};
