import type { Meta, StoryObj } from "@storybook/react-vite";

import { KindBadge } from "./KindBadge";

const meta = {
	title: "Components/KindBadge",
	component: KindBadge,
	parameters: { layout: "padded" },
	args: { children: "orchestrator" },
} satisfies Meta<typeof KindBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Truncated: Story = {
	args: { children: "service-account-with-workload-identity" },
	decorators: [
		(Story) => (
			<div className="flex w-40">
				<Story />
			</div>
		),
	],
};
