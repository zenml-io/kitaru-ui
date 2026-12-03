import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { chartToneColor } from "../../lib/chart";
import { ChartTooltip } from "./ChartTooltip";

const meta = {
	title: "Components/Charts/ChartTooltip",
	component: ChartTooltip,
	parameters: { docs: { story: { inline: false, iframeHeight: 180 } } },
	args: {
		title: "How sessions ended",
		rows: [
			{
				label: "Escalated",
				value: "41 of 214 · 19%",
				color: chartToneColor("warning", "kitaru"),
			},
		],
		children: (
			<button
				type="button"
				aria-label="Escalated"
				className="h-4 w-28 rounded-xs bg-chart-warning"
			/>
		),
	},
	decorators: [
		(Story) => (
			<div className="bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ChartTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The one always-open story */
export const Open: Story = {
	args: { open: true },
	play: async ({ canvasElement }) => {
		const body = within(canvasElement.ownerDocument.body);
		await expect(await body.findByText("41 of 214 · 19%")).toBeVisible();
	},
};

export const SeveralRows: Story = {
	args: {
		open: true,
		title: "Original",
		rows: [
			{ label: "Fail", value: "24", color: chartToneColor("bad", "kitaru") },
			{ label: "Pass", value: "7", color: chartToneColor("good", "kitaru") },
		],
	},
};

/** Rows without a swatch, e.g. a scale */
export const PlainRows: Story = {
	args: {
		open: true,
		title: "Rate",
		rows: [
			{
				label: "Range",
				value: "10–20%",
				color: "var(--chart-seq-kitaru-1)",
			},
			{ label: "Scale", value: "0–100%" },
		],
	},
};
