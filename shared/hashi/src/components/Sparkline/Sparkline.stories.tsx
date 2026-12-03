import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { chartToneColor } from "../../lib/chart";
import { Sparkline } from "./Sparkline";

const meta = {
	title: "Components/Charts/Sparkline",
	component: Sparkline,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<div className="flex h-14 items-center gap-6 border-y border-accent">
					<span className="grow text-body text-foreground">
						Failed sessions
					</span>
					<div className="w-40 shrink-0">
						<Story />
					</div>
					<span className="w-8 shrink-0 text-right font-mono text-body text-foreground">
						52
					</span>
				</div>
			</div>
		),
	],
	args: {
		label: "Failed sessions",
		values: [41, 40, 42, 41, 44, 46, 50, 52],
		tooltip: {
			title: "Failed sessions",
			rows: [
				{
					label: "Start",
					value: "41",
					color: chartToneColor("focus", "kitaru"),
				},
				{ label: "Now", value: "52" },
			],
		},
	},
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sparkline in a row */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const chart = within(canvasElement).getByRole("figure", {
			name: "Failed sessions",
		});
		await expect(chart).toHaveTextContent("41, 40, 42, 41, 44, 46, 50, 52");
	},
};

export const Context: Story = {
	args: { tone: "context", tooltip: undefined },
};

export const Flat: Story = {
	args: { values: [12, 12, 12, 12], tooltip: undefined },
};

export const SinglePoint: Story = {
	args: { values: [52], tooltip: undefined },
};

export const Empty: Story = {
	args: { values: [], tooltip: undefined },
};
