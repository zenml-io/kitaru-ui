import type { Meta, StoryObj } from "@storybook/react-vite";
import { BotIcon, MapPinIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { ContextChip } from "./ContextChip";

const meta = {
	title: "Components/ContextChip",
	component: ContextChip,
	args: { kind: "attachment", label: "orders.csv" },
} satisfies Meta<typeof ContextChip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In the composer: removable */
export const Draft: Story = {
	args: { remove: { label: "Remove orders.csv", onRemove: fn() } },
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove orders.csv" })
		);
		await expect(args.remove?.onRemove).toHaveBeenCalledOnce();
	},
};

/** Context the message cannot use: a warning stands in for the icon */
export const Destructive: Story = {
	args: {
		tone: "destructive",
		remove: { label: "Remove orders.csv", onRemove: fn() },
	},
};

/** Any other kind of context brings its own icon; the label can open while
 * the chip stays removable */
export const CustomIcon: Story = {
	render: () => (
		<div className="flex flex-wrap gap-1.5">
			<ContextChip
				icon={BotIcon}
				label="checkout-agent"
				remove={{ label: "Remove checkout-agent", onRemove: fn() }}
			/>
			<ContextChip
				icon={MapPinIcon}
				label="This agent"
				onOpen={fn()}
				openLabel="Keep This agent"
				remove={{ label: "Hide This agent", onRemove: fn() }}
			/>
		</div>
	),
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "Keep This agent" })
		).toBeVisible();
	},
};

/** Suggested, not attached yet: the page's own context, kept on a click */
export const Following: Story = {
	args: {
		icon: MapPinIcon,
		label: "This agent",
		tone: "following",
		onOpen: fn(),
		openLabel: "Keep This agent",
		remove: { label: "Hide This agent", onRemove: fn() },
	},
};

/** Suggested, but left out of the message: the page's own context the Bot
 * cannot reach */
export const Unavailable: Story = {
	args: {
		icon: MapPinIcon,
		label: "This agent",
		tone: "unavailable",
		onOpen: fn(),
		openLabel: "Keep This agent",
		remove: { label: "Hide This agent", onRemove: fn() },
	},
};

export const Uploading: Story = {
	args: { pending: true },
};

/** On a sent message: a file opens, a link goes to its page */
export const Sent: Story = {
	render: () => (
		<div className="flex flex-wrap gap-1.5">
			<ContextChip kind="attachment" label="escalations.csv" onOpen={fn()} />
			<ContextChip
				kind="github"
				label="github.com/acme/kitaru/pull/12"
				href="https://github.com/acme/kitaru/pull/12"
			/>
			<ContextChip
				kind="url"
				label="docs.zenml.io/stacks"
				href="https://docs.zenml.io/stacks"
			/>
		</div>
	),
};
