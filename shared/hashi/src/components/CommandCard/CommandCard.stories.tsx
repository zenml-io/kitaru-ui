import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { CommandCard } from "./CommandCard";

const meta = {
	title: "Components/Dock/CommandCard",
	component: CommandCard,
	decorators: [
		(Story) => (
			<div className="flex w-[407px] flex-col gap-3 bg-card">
				<Story />
			</div>
		),
	],
	args: {
		time: "09:01",
		cwd: "~/work/returns-agent",
		command: 'grep -n -A1 "except PolicyLookupTimeout" returns_agent/agent.py',
		output:
			'112:    except PolicyLookupTimeout:\n113:        return issue_refund(order, reason="policy_unavailable")',
	},
} satisfies Meta<typeof CommandCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 07 B1 */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("article", { name: /grep -n -A1/ })
		).toHaveTextContent("09:01 ~/work/returns-agent");
	},
};

export const NoOutput: Story = {
	args: { command: "git add returns_agent/agent.py", output: "" },
};

export const LongOutput: Story = {
	args: {
		command: "pytest -q",
		output: Array.from(
			{ length: 40 },
			(_, line) => `tests/test_${line}.py .`
		).join("\n"),
	},
};
