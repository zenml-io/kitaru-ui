import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DiffFile, DiffView } from "./DiffView";

const diff = [
	"@@ -110,5 +110,5 @@ def handle_refund(order):",
	" try:",
	"     policy = lookup_policy(order.id, timeout=10)",
	" except PolicyLookupTimeout:",
	'-    return issue_refund(order, reason="policy_unavailable")',
	'+    return escalate(order, reason="policy_unavailable")',
	" return decide_refund(order, policy)",
].join("\n");

const meta = {
	title: "Components/Dock/DiffView",
	component: DiffView,
	decorators: [
		(Story) => (
			<div className="w-[406px] bg-card">
				<Story />
			</div>
		),
	],
	args: { diff, label: "returns_agent/agent.py" },
} satisfies Meta<typeof DiffView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Inside the viewer (Paper 07 C1) */
export const Framed: Story = {
	play: async ({ canvas }) => {
		const view = canvas.getByRole("figure", { name: "returns_agent/agent.py" });
		await expect(view).toHaveTextContent("110");
		await expect(view).toHaveTextContent(
			'Removed: return issue_refund(order, reason="policy_unavailable")'
		);
	},
};

export const TwoHunks: Story = {
	args: {
		diff: `${diff}\n@@ -140,3 +140,4 @@\n     log(order)\n+    metrics.count("escalated")\n     return result`,
	},
};

/** A file in the Changes tab (Paper 07 B2) */
export const File: Story = {
	decorators: [
		(Story) => (
			<div className="w-[439px] bg-card">
				<Story />
			</div>
		),
	],
	render: () => (
		<DiffFile path="returns_agent/agent.py" diff={diff} added={1} removed={1} />
	),
	play: async ({ canvas, userEvent }) => {
		const head = canvas.getByRole("button", { name: /returns_agent/ });
		await userEvent.click(head);
		await expect(head).toHaveAttribute("aria-expanded", "false");
		await expect(canvas.queryByRole("figure")).toBeNull();
	},
};
