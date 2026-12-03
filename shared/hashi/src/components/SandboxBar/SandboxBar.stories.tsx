import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SandboxBar } from "./SandboxBar";

const onWake = fn();
const ssh = "ssh chat-3f9a2c1e@ssh.acme.dev";

const meta = {
	title: "Components/Dock/SandboxBar",
	component: SandboxBar,
	decorators: [
		(Story, { args }) => (
			<div
				className="bg-card"
				style={{ width: args.variant === "panel" ? 438 : 300 }}
			>
				<Story />
			</div>
		),
	],
	args: { variant: "card", status: "live", ssh, onWake },
} satisfies Meta<typeof SandboxBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CardLive: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("status")).toHaveTextContent("Live");
		await expect(
			canvas.getByRole("button", { name: "Copy SSH command" })
		).toBeVisible();
	},
};

export const CardStarting: Story = { args: { status: "starting" } };

export const CardAsleep: Story = {
	args: { status: "asleep", ssh: undefined },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Wake" }));
		await expect(onWake).toHaveBeenCalled();
	},
};

export const PanelLive: Story = {
	args: { variant: "panel", validUntil: "Valid until 10:14" },
	play: async ({ canvas }) => {
		await expect(canvas.getByText(ssh)).toBeVisible();
		await expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible();
	},
};

export const PanelAsleep: Story = {
	args: { variant: "panel", status: "asleep", ssh: undefined },
};
