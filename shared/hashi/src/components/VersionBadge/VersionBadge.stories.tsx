import type { Meta, StoryObj } from "@storybook/react-vite";

import { VersionBadge } from "./VersionBadge";

const meta = {
	title: "Components/VersionBadge",
	component: VersionBadge,
	parameters: { layout: "padded" },
	args: { children: "v12" },
} satisfies Meta<typeof VersionBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Truncated: Story = {
	args: { children: "v11-hotfix-retrieval-timeout-and-reranker" },
	decorators: [
		(Story) => (
			<div className="flex w-40">
				<Story />
			</div>
		),
	],
};
