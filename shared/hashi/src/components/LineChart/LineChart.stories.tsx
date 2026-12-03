import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { formatChartPercent } from "../../lib/chart";
import { LineChart } from "./LineChart";

const weeks = [
	"Oct 12",
	"Oct 19",
	"Oct 26",
	"Nov 2",
	"Nov 9",
	"Nov 16",
	"Nov 23",
	"Nov 30",
];

const passRates = [
	{
		label: "policy_cited",
		values: [0.8, 0.81, 0.82, 0.84, 0.83, 0.85, 0.86, 0.86],
	},
	{
		label: "tone_ok",
		values: [0.93, 0.935, 0.94, 0.94, 0.95, 0.945, 0.95, 0.95],
	},
	{
		label: "refund_correct",
		values: [0.76, 0.74, 0.77, 0.72, 0.73, 0.7, 0.72, 0.71],
	},
	{
		label: "no_pii",
		values: [0.98, 0.985, 0.99, 0.985, 0.99, 0.99, 0.99, 0.99],
	},
	{
		label: "escalation_ok",
		values: [0.7, 0.72, 0.71, 0.74, 0.75, 0.77, 0.78, 0.78],
	},
];

const meta = {
	title: "Components/Charts/LineChart",
	component: LineChart,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Pass rate by evaluator",
		xLabels: weeks,
		series: passRates,
		format: formatChartPercent,
		tooltipTitle: "Pass rate by evaluator",
	},
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Line, direct labels */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const chart = within(canvasElement).getByRole("figure", {
			name: "Pass rate by evaluator",
		});
		await expect(chart).toHaveTextContent("refund_correct71%");
		await expect(chart).toHaveTextContent("Oct 12 76%");
		chart.querySelector<HTMLElement>("[tabindex='0']")?.focus();
		await userEvent.keyboard("{ArrowRight}");
		await expect(within(chart).getByRole("status")).toHaveTextContent(
			"refund_correct76%"
		);
	},
};

/** Highlighted line */
export const Highlighted: Story = {
	args: {
		tooltipTitle: "Pass rate",
		series: passRates.map((series) => ({
			...series,
			focus: series.label === "refund_correct",
		})),
	},
};

/** Six series and no focus: only the first five draw */
export const AtLimit: Story = {
	args: {
		series: [
			...passRates,
			{
				label: "handoff_ok",
				values: [0.6, 0.62, 0.61, 0.65, 0.66, 0.64, 0.67, 0.68],
			},
		],
	},
};

export const Asked: Story = {
	args: { onAsk: fn() },
};

/** All values equal: the line sits in the middle */
export const Flat: Story = {
	args: {
		series: [{ label: "no_pii", values: weeks.map(() => 0.99) }],
	},
};

/** `null` breaks the line, including at both ends and around a lone point */
export const Gaps: Story = {
	args: {
		series: [
			{
				label: "policy_cited",
				values: [null, 0.81, 0.82, null, 0.83, null, 0.86, null],
			},
			{
				label: "tone_ok",
				values: [0.93, 0.935, null, null, 0.95, 0.945, 0.95, 0.95],
			},
		],
	},
};

export const ThreePoints: Story = {
	args: {
		xLabels: weeks.slice(0, 3),
		series: passRates.map((series) => ({
			...series,
			values: series.values.slice(0, 3),
		})),
	},
};

export const ManyPoints: Story = {
	args: {
		xLabels: Array.from({ length: 30 }, (_, index) => `Nov ${index + 1}`),
		series: passRates.map((series, seriesIndex) => ({
			...series,
			values: Array.from(
				{ length: 30 },
				(_, index) =>
					series.values[index % 8] + Math.sin(index / 3 + seriesIndex) * 0.01
			),
		})),
	},
};

export const LongLabels: Story = {
	args: {
		series: passRates.map((series) => ({
			...series,
			label: `${series.label}_with_a_much_longer_evaluator_name`,
		})),
	},
};

export const SingleSeries: Story = {
	args: { series: passRates.slice(2, 3) },
};

export const Empty: Story = {
	args: { xLabels: [], series: [] },
};

export const Small: Story = {
	args: { size: "sm", series: passRates.slice(2, 3) },
};
