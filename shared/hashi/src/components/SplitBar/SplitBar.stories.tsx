import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { fn } from "storybook/test";

import { SplitBar } from "./SplitBar";

const meta = {
	title: "Components/Charts/SplitBar",
	component: SplitBar,
	args: {
		label: "How sessions ended",
		legend: true,
		tooltipTitle: "How sessions ended",
		rows: [
			{
				segments: [
					{ label: "Resolved", value: 158, tone: "good", onAsk: fn() },
					{ label: "Escalated", value: 41, tone: "warning", onAsk: fn() },
					{ label: "Abandoned", value: 15, tone: "neutral", onAsk: fn() },
				],
			},
		],
	},
	decorators: [
		(Story) => (
			<div className="w-140 bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SplitBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S3, Split bar */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Escalated")).toBeInTheDocument();
		await expect(canvas.getByText("158")).toBeInTheDocument();
	},
};

/** Paper S3, Coverage bar */
export const Coverage: Story = {
	args: {
		label: "Coverage",
		tooltipTitle: undefined,
		rows: [
			{
				segments: [
					{ label: "Analyzed", value: 214, tone: "good" },
					{ label: "Skipped", value: 33, tone: "neutral" },
					{ label: "Failed", value: 3, tone: "bad" },
				],
			},
		],
	},
};

/** Paper S3, Before and after split pair */
export const Pair: Story = {
	args: {
		label: "Original and replay",
		legend: false,
		rows: [
			{
				label: "Original",
				value: 24,
				segments: [
					{ label: "Pass", value: 7, tone: "good" },
					{ label: "Fail", value: 24, tone: "bad" },
				],
			},
			{
				label: "Replay",
				value: 2,
				segments: [
					{ label: "Pass", value: 29, tone: "good" },
					{ label: "Fail", value: 2, tone: "bad" },
				],
			},
		],
	},
};

/**
 * Failed is under 2% before: a pair keeps it as a sliver rather than folding
 * it into Other, so it keeps its color and the legend gives its count before (1)
 */
export const PairNewSegment: Story = {
	args: {
		label: "Before and after",
		rows: [
			{
				label: "Before",
				segments: [
					{ label: "Resolved", value: 99, tone: "good" },
					{ label: "Failed", value: 1, tone: "bad", onAsk: fn() },
				],
			},
			{
				label: "After",
				segments: [
					{ label: "Resolved", value: 90, tone: "good" },
					{ label: "Failed", value: 10, tone: "bad", onAsk: fn() },
				],
			},
		],
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Failed")).toBeInTheDocument();
	},
};

/** Six segments: the smallest two fold into Other; one under 2% folds too */
export const AtLimit: Story = {
	args: {
		rows: [
			{
				segments: [
					{ label: "Resolved", value: 120 },
					{ label: "Escalated", value: 41 },
					{ label: "Abandoned", value: 15 },
					{ label: "Timed out", value: 9 },
					{ label: "Blocked", value: 5 },
					{ label: "Unknown", value: 1 },
				],
			},
		],
		palette: "categories",
	},
};

export const Zero: Story = {
	args: {
		rows: [
			{
				segments: [
					{ label: "Resolved", value: 0 },
					{ label: "Escalated", value: 0 },
				],
			},
		],
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				segments: [
					{
						label: "Resolved without any human review at all",
						value: 158,
						tone: "good",
					},
					{
						label: "Escalated to the on-call reviewer",
						value: 41,
						tone: "warning",
					},
				],
			},
		],
	},
};
