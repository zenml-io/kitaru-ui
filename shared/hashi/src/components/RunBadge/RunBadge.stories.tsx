import type { Meta, StoryObj } from "@storybook/react-vite";

import { RunBadge } from "./RunBadge";

const meta = {
	title: "Components/RunBadge",
	component: RunBadge,
	parameters: { layout: "padded" },
	args: { children: "#0423", status: "completed", statusLabel: "Completed" },
} satisfies Meta<typeof RunBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Statuses: Story = {
	render: () => (
		<div className="flex items-center gap-2">
			<RunBadge status="completed" statusLabel="Completed">
				#0423
			</RunBadge>
			<RunBadge status="failed" statusLabel="Failed">
				#0422
			</RunBadge>
			<RunBadge status="running" statusLabel="Running">
				#0421
			</RunBadge>
			<RunBadge status="initializing" statusLabel="Initializing">
				#0420
			</RunBadge>
			<RunBadge status="cached" statusLabel="Cached">
				#0419
			</RunBadge>
			<RunBadge>398e8bf9</RunBadge>
		</div>
	),
};

export const Linked: Story = {
	args: { status: "failed", statusLabel: "Failed", render: <a href="#run" /> },
};

export const Truncated: Story = {
	render: (args) => (
		<div className="w-12">
			<RunBadge {...args} />
		</div>
	),
};
