import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { StepStrip } from "./StepStrip";

const rows = [
	{
		label: "Policy check skipped",
		count: 24,
		lastGoodStep: 6,
		firstWrongStep: 7,
		severity: "high",
	},
	{
		label: "Wrong order looked up",
		count: 14,
		lastGoodStep: 2,
		firstWrongStep: 3,
		severity: "medium",
	},
	{
		label: "Tool error",
		count: 9,
		lastGoodStep: 3,
		firstWrongStep: 4,
		severity: "low",
	},
] as const;

const meta = {
	title: "Components/Charts/StepStrip",
	component: StepStrip,
	args: {
		label: "Where sessions first go wrong",
		totalSteps: 10,
		rows: [...rows],
	},
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof StepStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Policy check skipped")).toBeVisible();
		await expect(canvas.getByText("24")).toBeVisible();
	},
};

/** A panel in small multiples */
export const Bare: Story = {
	args: { showLabels: false, rows: [rows[0]] },
};

export const Ask: Story = {
	args: { rows: [{ ...rows[0], onAsk: fn() }] },
};

/** Past 24 steps a row draws 24 cells around its marked steps */
export const AtLimit: Story = {
	args: {
		totalSteps: 60,
		rows: [{ ...rows[0], lastGoodStep: 40, firstWrongStep: 41 }],
	},
};

export const Zero: Story = {
	args: { rows: [{ label: "Tool error", count: 0 }] },
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				...rows[0],
				label:
					"Agent skipped the refund policy check before issuing the refund",
			},
		],
	},
};
