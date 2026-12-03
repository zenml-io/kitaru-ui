import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { ChatFailure } from "./ChatFailure";

const reconnect = fn();

const meta = {
	title: "Components/ChatFailure",
	component: ChatFailure,
	args: {
		title: "Atlas couldn't reach ZenML Pro",
		error: "401 Unauthorized: invalid API key",
		actions: (
			<>
				<Button size="xs" onClick={reconnect}>
					Reconnect
				</Button>
				<Button size="xs" variant="outline">
					New chat
				</Button>
			</>
		),
	},
} satisfies Meta<typeof ChatFailure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.getByRole("alert")).toHaveTextContent(
			"401 Unauthorized"
		);
		await userEvent.click(canvas.getByRole("button", { name: "Reconnect" }));
		await expect(reconnect).toHaveBeenCalledOnce();
	},
};
