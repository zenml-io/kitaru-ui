import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import {
	MetricCompare,
	type MetricCompareMetric,
	type MetricCompareProps,
} from "./MetricCompare";

const metrics: MetricCompareMetric[] = [
	{ name: "mape", values: [8.2, 9.1], better: "lower" },
	{ name: "rmse", values: [412, 455], better: "lower" },
	{ name: "wape", values: [7.9, 7.8], better: "lower" },
];

const formatPercent: MetricCompareProps["format"] = (value, metric) =>
	metric.name === "rmse" ? String(value) : `${value}%`;

const meta = {
	title: "Components/MetricCompare",
	component: MetricCompare,
	args: { versions: ["v14", "v13"], metrics, format: formatPercent },
	decorators: [
		(Story) => (
			<div className="w-[600px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof MetricCompare>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const cells = canvas.getAllByRole("cell");
		await expect(cells[0]).toHaveClass("text-primary-text");
		await expect(cells[1]).toHaveClass("text-muted-foreground");
		await expect(cells[5]).toHaveClass("text-primary-text");
	},
};

export const HigherIsBetter: Story = {
	args: {
		metrics: [
			{ name: "accuracy", values: [0.94, 0.91], better: "higher" },
			{ name: "recall", values: [0.88, 0.9], better: "higher" },
			{ name: "f1", values: [0.9, 0.9], better: "higher" },
		],
		format: undefined,
	},
};

export const NoWinner: Story = {
	args: {
		metrics: [
			{ name: "framework", values: ["lightgbm", "xgboost"] },
			{ name: "trained_on", values: ["2026-10-02", "2026-09-18"] },
			{ name: "dataset", values: ["sales_v7", "sales_v6"], better: "lower" },
		],
		format: undefined,
	},
	play: async ({ canvasElement }) => {
		for (const cell of within(canvasElement).getAllByRole("cell")) {
			await expect(cell).not.toHaveClass("text-primary-text");
		}
	},
};

export const ThreeVersions: Story = {
	args: {
		versions: ["v14", "v13", "v12"],
		metrics: [
			{ name: "mape", values: [8.2, 9.1, 9.6], better: "lower" },
			{ name: "rmse", values: [412, 455, 440], better: "lower" },
			{ name: "wape", values: [7.9, 7.8, 8.4], better: "lower" },
		],
	},
};

export const ModelDetailCompare: Story = {
	args: { versions: ["v14", "v13"] },
	decorators: [
		(Story) => (
			<div className="flex w-[640px] flex-col gap-3 rounded-lg border border-border bg-card p-5">
				<h2 className="text-title font-medium text-foreground">
					Compare v14 with v13
				</h2>
				<Story />
			</div>
		),
	],
	parameters: { docs: { story: { inline: false, iframeHeight: 280 } } },
};

export const KaizenModel: Story = {
	decorators: [
		(Story) => (
			<div data-crop="metrics" className="w-[600px]">
				<Story />
			</div>
		),
	],
	parameters: { docs: { story: { inline: false, iframeHeight: 170 } } },
};
