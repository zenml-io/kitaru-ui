import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ComparisonTable } from "./ComparisonTable";

const meta = {
	title: "Components/Dock/ComparisonTable",
	component: ComparisonTable,
	decorators: [
		(Story) => (
			<div className="w-[406px] bg-card">
				<Story />
			</div>
		),
	],
	args: {
		left: "Before",
		right: "After",
		rows: [
			{ label: "Refunds without a policy match", left: "8", right: "0" },
			{ label: "Escalated to support", left: "0", right: "8" },
			{ label: "Decision time on a timeout", left: "10.4 s", right: "0.6 s" },
			{ label: "Sessions passing", left: "40 of 48", right: "48 of 48" },
		],
	},
} satisfies Meta<typeof ComparisonTable>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Before and after a fix (Paper 07 C3) */
export const Default: Story = {
	play: async ({ canvas }) => {
		const row = canvas.getByRole("row", { name: /Sessions passing/ });
		await expect(row).toHaveTextContent("48 of 48");
	},
};

export const Missing: Story = {
	args: {
		rows: [
			{
				label: "Sessions passing",
				left: null,
				right: "48 of 48",
				important: true,
			},
			{ label: "Decision time on a timeout", left: "10.4 s", right: null },
		],
	},
};
