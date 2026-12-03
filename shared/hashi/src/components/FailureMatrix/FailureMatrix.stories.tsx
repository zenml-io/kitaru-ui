import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { FailureMatrix } from "./FailureMatrix";

const rows = ["issue_refund", "lookup_order", "edit_order", "send_reply"];
const columns = ["Start", "lookup_order", "edit_order", "check_refund_policy"];
const cells = [
	{
		row: "issue_refund",
		column: "edit_order",
		count: 24,
		tooltip: [
			{ label: "Last good", value: "edit_order", color: "var(--chart-good)" },
			{
				label: "First wrong",
				value: "issue_refund",
				color: "var(--chart-fail-1)",
			},
		],
	},
	{ row: "lookup_order", column: "Start", count: 10 },
	{ row: "lookup_order", column: "lookup_order", count: 4 },
	{ row: "edit_order", column: "lookup_order", count: 6 },
	{ row: "send_reply", column: "lookup_order", count: 2 },
	{ row: "send_reply", column: "check_refund_policy", count: 6 },
];

const meta = {
	title: "Components/Charts/FailureMatrix",
	component: FailureMatrix,
	args: {
		label: "Where sessions go wrong",
		rows,
		columns,
		cells,
		tooltipTitle: (cell) => `${cell.count} sessions`,
	},
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof FailureMatrix>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("rowheader", { name: "issue_refund" })
		).toBeVisible();
		await expect(canvas.getByText("24")).toBeVisible();
	},
};

export const Ask: Story = {
	args: { cells: [{ ...cells[0], onAsk: fn() }, ...cells.slice(1)] },
};

/** Past 6 rows and 6 columns the least-failing states fold into Other */
export const AtLimit: Story = {
	args: {
		rows: [...rows, "send_email", "close_ticket", "escalate"],
		columns: [...columns, "send_email", "close_ticket", "escalate"],
		cells: [
			...cells,
			{ row: "send_email", column: "escalate", count: 1 },
			{ row: "close_ticket", column: "send_email", count: 3 },
			{ row: "escalate", column: "close_ticket", count: 2 },
		],
	},
};

export const Zero: Story = {
	args: { cells: [] },
};

export const LongLabels: Story = {
	args: {
		rows: ["issue_refund_to_original_payment_method", ...rows.slice(1)],
		cells: [
			{
				row: "issue_refund_to_original_payment_method",
				column: "edit_order",
				count: 24,
			},
			...cells.slice(1),
		],
	},
};
