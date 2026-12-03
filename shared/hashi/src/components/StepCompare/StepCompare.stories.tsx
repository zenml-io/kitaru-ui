import type { Meta, StoryObj } from "@storybook/react-vite";
import { MessageSquare, Wrench } from "lucide-react";
import { expect, within } from "storybook/test";

import { StepCompare } from "./StepCompare";

const meta = {
	title: "Components/Charts/StepCompare",
	component: StepCompare,
	args: {
		label: "Condition and counterexample",
		sideIcon: MessageSquare,
		stepIcon: Wrench,
		left: {
			title: "ses_4f2a91",
			verdict: { label: "Fail", tone: "bad" },
			steps: [
				{ label: "edit_order" },
				{ status: "missing" },
				{ label: "issue_refund" },
			],
		},
		right: {
			title: "ses_2e77a0",
			verdict: { label: "Pass", tone: "good" },
			steps: [
				{ label: "edit_order" },
				{ label: "check_refund_policy", hint: "step 6" },
				{ label: "issue_refund" },
			],
		},
	},
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof StepCompare>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("ses_4f2a91")).toBeVisible();
		await expect(canvas.getByText("check_refund_policy")).toBeVisible();
	},
};

export const Highlights: Story = {
	args: {
		left: {
			title: "ses_4f2a91",
			verdict: { label: "Fail", tone: "bad" },
			steps: [{ label: "edit_order", status: "highlight-bad" }],
		},
		right: {
			title: "ses_2e77a0",
			verdict: { label: "Pass", tone: "good" },
			steps: [{ label: "edit_order", status: "highlight-good" }],
		},
	},
};

export const LongLabels: Story = {
	args: {
		right: {
			title: "ses_2e77a0",
			verdict: { label: "Pass", tone: "good" },
			steps: [
				{ label: "edit_order" },
				{ label: "check_refund_policy_for_gift_card_orders" },
				{ label: "issue_refund" },
			],
		},
	},
};
