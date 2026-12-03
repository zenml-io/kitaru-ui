import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { ToolCycle } from "./ToolCycle";

const meta = {
	title: "Components/Charts/ToolCycle",
	component: ToolCycle,
	args: {
		label: "Longest tool loop",
		steps: [{ name: "search" }, { name: "fetch_page" }],
		repeatCount: 14,
		hint: "Longest repeat",
		hintNote: "in 23 sessions",
	},
	decorators: [
		(Story) => (
			<div className="max-w-xl bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ToolCycle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("fetch_page")).toBeVisible();
		await expect(canvas.getByText("14×")).toBeVisible();
	},
};

export const Failing: Story = {
	args: {
		steps: [{ name: "search" }, { name: "fetch_page", status: "error" }],
	},
};

export const Ask: Story = {
	args: { onAsk: fn() },
};

export const LongLabels: Story = {
	args: {
		steps: [
			{ name: "search_knowledge_base" },
			{ name: "fetch_page_content" },
			{ name: "summarize_document", status: "error" },
			{ name: "write_answer_draft" },
		],
	},
};
