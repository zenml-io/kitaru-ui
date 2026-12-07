import type { Meta, StoryObj } from "@storybook/react-vite";

import { SessionChip } from "./SessionChip";

const meta = {
	title: "Components/SessionChip",
	component: SessionChip,
	args: {
		id: "972af96",
		fullId: "01a09048-6e8c-7240-835a-24c0e972af96",
	},
	argTypes: {
		state: {
			control: "inline-radio",
			options: ["default", "deleted", "other-workspace"],
		},
	},
} satisfies Meta<typeof SessionChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Deleted: Story = {
	args: { state: "deleted", note: "Session deleted" },
};

export const OtherWorkspace: Story = {
	args: { state: "other-workspace", note: "in billing-agents" },
};
