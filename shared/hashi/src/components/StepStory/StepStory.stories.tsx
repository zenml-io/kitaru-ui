import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { StepStory } from "./StepStory";

const steps = [
	{ number: 1, text: "User asks for a refund" },
	{ number: 2, text: "Agent looks up the order" },
	{ number: 3, text: "Lookup fails" },
	{
		number: 4,
		text: "Agent promises the refund anyway",
		tone: "bad",
		hint: "step 7 · first wrong",
	},
] as const;

const meta = {
	title: "Components/Charts/StepStory",
	component: StepStory,
	args: { label: "How the session went wrong", steps: [...steps] },
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof StepStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByText("Agent promises the refund anyway")
		).toBeVisible();
		await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
	},
};

export const NoWrongStep: Story = {
	args: { steps: steps.slice(0, 3) },
};

export const LongLabels: Story = {
	args: {
		steps: [
			{
				number: 1,
				text: "User asks for a refund on an order placed eleven weeks ago with a coupon that has since expired and a gift card that was partly spent",
			},
			steps[3],
		],
	},
};

/** A host passes rendered prose, e.g. inline Markdown with code */
export const RichText: Story = {
	args: {
		steps: [
			steps[0],
			{
				number: 2,
				text: (
					<>
						Returned the order with{" "}
						<code className="font-mono">risk_flags</code> set to{" "}
						<strong>account_takeover_review</strong>
					</>
				),
				tone: "bad",
			},
		],
	},
};
