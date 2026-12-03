import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { AppBanner } from "./AppBanner";

const onAction = fn();
const onDismiss = fn();

const MAINTENANCE =
	"Maintenance on Oct 9, 18:00–20:00 UTC. Runs keep going; the dashboard may be slow.";

const meta = {
	title: "Components/AppBanner",
	component: AppBanner,
	args: {
		tone: "info",
		children: MAINTENANCE,
		action: { label: "Details", onClick: onAction },
		onDismiss,
	},
	argTypes: {
		tone: { control: "inline-radio", options: ["info", "warning", "error"] },
	},
	decorators: [
		(Story) => (
			<div className="w-full min-w-[640px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof AppBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Details" }));
		await expect(onAction).toHaveBeenCalled();
		await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
		await expect(onDismiss).toHaveBeenCalled();
	},
};

export const Error: Story = {
	args: {
		tone: "error",
		children:
			"Can't reach the artifact store in eu-central. New runs will fail until it's back.",
		action: { label: "View status", onClick: onAction },
	},
};

export const Warning: Story = {
	args: {
		tone: "warning",
		children:
			"This agent has more runs than one request can return, so the rows below cover only its 200 most recent runs.",
		action: undefined,
	},
};

/** A bold title leads the message; two actions sit side by side */
export const TitleAndTwoActions: Story = {
	args: {
		tone: "error",
		title: "Upgrade failed",
		children:
			"This workspace can't be upgraded from the dashboard or rolled back automatically.",
		action: [
			{ label: "Contact in Slack", onClick: onAction },
			{ label: "Contact us", onClick: onAction },
		],
		onDismiss: undefined,
	},
	play: async ({ canvas, userEvent }) => {
		await expect(canvas.getByText("Upgrade failed")).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Contact us" }));
		await expect(onAction).toHaveBeenCalled();
	},
};

export const MessageOnly: Story = {
	args: {
		children: "Your trial ends in 3 days.",
		action: undefined,
		onDismiss: undefined,
	},
};

export const LongMessage: Story = {
	decorators: [
		(Story) => (
			<div className="w-[480px]">
				<Story />
			</div>
		),
	],
};

/** The banner pushes the page down; it never covers it. */
export const Composed: Story = {
	render: (args) => (
		<div className="flex h-64 flex-col overflow-clip rounded-lg border border-border bg-background">
			<AppBanner {...args} />
			<div className="flex flex-col gap-1 p-5">
				<h1 className="text-h20">Runs</h1>
				<p className="text-body text-muted-foreground">
					forecasting · 128 runs in the last 7 days
				</p>
			</div>
		</div>
	),
};

export const KaizenMaintenance: Story = {
	render: (args) => (
		<div data-crop="banner" className="w-[1366px]">
			<AppBanner {...args} />
		</div>
	),
};
