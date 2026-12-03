import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeText, InlineCode } from "./InlineCode";

const meta = {
	title: "Components/InlineCode",
	component: InlineCode,
	args: { children: "issue_refund" },
} satisfies Meta<typeof InlineCode>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InProse: Story = {
	render: () => (
		<p className="text-body text-secondary-foreground">
			<CodeText text="The agent called `issue_refund` after `policy_lookup` failed." />
		</p>
	),
};

export const KaizenHome: Story = {
	render: () => (
		<div data-crop="code">
			<p className="text-body text-secondary-foreground">
				<CodeText text="The agent called `issue_refund` when it should have escalated." />
			</p>
		</div>
	),
};
