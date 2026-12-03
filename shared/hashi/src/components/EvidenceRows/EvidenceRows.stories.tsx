import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { EvidenceRows } from "./EvidenceRows";

const link = <a href="#session" />;
const fail = { label: "Fail", tone: "bad" } as const;
const pass = { label: "Pass", tone: "good" } as const;

const rows = [
	{ id: "a", title: "ses_4f2a91", link, verdict: fail },
	{ id: "b", title: "ses_7b03e2", link, verdict: fail },
	{ id: "c", title: "ses_c918d4", link, verdict: pass },
	{ id: "d", title: "ses_2e77a0", link, verdict: pass },
];

const meta = {
	title: "Components/Charts/EvidenceRows",
	component: EvidenceRows,
	args: { label: "Sessions behind the finding", rows },
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof EvidenceRows>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("link", { name: "ses_4f2a91" })
		).toBeVisible();
		await expect(canvas.getAllByText("Fail")).toHaveLength(2);
	},
};

export const WithHint: Story = {
	args: { rows: [{ ...rows[0], hint: "step 7", note: "2 min ago" }, rows[2]] },
};

export const Neutral: Story = {
	args: {
		rows: [
			{
				id: "e",
				title: "ses_0a11bb",
				verdict: { label: "Skipped", tone: "neutral" },
			},
		],
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				...rows[0],
				title:
					"ses_4f2a91_with_a_very_long_identifier_that_keeps_going_and_going_past_the_row",
			},
		],
	},
};

export const LongNote: Story = {
	args: {
		rows: [
			{
				...rows[2],
				hint: "step 6",
				note: "There are no passing sessions in this check set; every listed escalation has a non-null structured amount despite the tool returning null.",
			},
			{ ...rows[0], hint: "step 3", note: "get_return_policy" },
		],
	},
};

/** More than three rows collapse behind a "Show more" toggle. */
export const ManyRows: Story = {
	args: {
		rows: [
			...rows,
			{ id: "e", title: "ses_91ac03", link, verdict: fail },
			{ id: "f", title: "ses_5d20fe", link, verdict: pass },
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
	},
};
