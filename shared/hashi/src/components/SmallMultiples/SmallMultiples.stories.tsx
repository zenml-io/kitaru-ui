import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SmallMultiples } from "./SmallMultiples";

const Bars = ({ heights }: { heights: number[] }) => (
	<div className="flex h-6 items-end gap-0.75">
		{heights.map((height, i) => (
			<span
				key={i}
				className="w-5.75 rounded-xs bg-chart-context"
				style={{ height: `${height}%` }}
			/>
		))}
	</div>
);

const names = [
	"meridian-support",
	"harbor-returns",
	"quill-writer",
	"relay-triage",
];

const meta = {
	title: "Components/Charts/SmallMultiples",
	component: SmallMultiples,
	decorators: [
		(Story) => (
			<div className="w-140.5 bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Steps by agent",
		panels: names.map((name, i) => ({
			label: name,
			content: (
				<Bars
					heights={[40, 70, 100, 55, 30, 80, 20, 60, 90, 45].map(
						(h) => (h + i * 10) % 100 || 10
					)}
				/>
			),
		})),
	},
} satisfies Meta<typeof SmallMultiples>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S6 "Small multiples" */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("harbor-returns")).toBeVisible();
	},
};

export const Three: Story = { args: { columns: 3 } };

export const AtLimit: Story = {
	args: {
		panels: Array.from({ length: 8 }, (_, i) => ({
			label: `agent-${i + 1}`,
			content: <Bars heights={[30, 60, 90]} />,
		})),
	},
};

export const LongLabels: Story = {
	args: {
		panels: [
			{
				label: "meridian-support-escalations-eu-west",
				content: <Bars heights={[30, 60, 90]} />,
			},
		],
	},
};
