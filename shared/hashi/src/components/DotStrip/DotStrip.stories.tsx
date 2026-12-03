import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DotStrip } from "./DotStrip";

const values = [
	1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9, 9,
	10, 11, 12, 13,
];

const meta = {
	title: "Components/Charts/DotStrip",
	component: DotStrip,
	decorators: [
		(Story) => (
			<div className="w-140.5 bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Tool calls per session",
		tooltipTitle: "Tool calls per session",
		unit: "Session",
		min: 0,
		max: 30,
		points: [
			...values.map((value, i) => ({ id: `s${i}`, value })),
			{ id: "a", value: 22, highlight: true },
			{ id: "b", value: 24, highlight: true },
			{ id: "c", value: 28, highlight: true },
			{ id: "d", value: 30, highlight: true },
		],
	},
} satisfies Meta<typeof DotStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S4 "Dot strip per session" */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getAllByLabelText("Session 22")).toHaveLength(1);
	},
};

export const AtLimit: Story = {
	args: {
		points: Array.from({ length: 120 }, (_, i) => ({
			id: `p${i}`,
			value: (i * 7) % 30,
		})),
	},
};

export const Empty: Story = { args: { points: [] } };

export const LongLabels: Story = {
	args: {
		unit: "Session identifier",
		points: [
			{ id: "a", value: 12, highlight: true, label: "sess_7f3a91c2e4b8" },
		],
	},
};
