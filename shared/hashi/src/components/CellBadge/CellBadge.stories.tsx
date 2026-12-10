import type { Meta, StoryObj } from "@storybook/react-vite";

import { CellBadge } from "./CellBadge";

const meta = {
	title: "Components/CellBadge",
	component: CellBadge,
	parameters: { layout: "padded" },
	args: { children: "cost-delta", mono: true },
} satisfies Meta<typeof CellBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
	render: () => (
		<div className="flex items-center gap-2">
			<CellBadge mono>cost-delta</CellBadge>
			<CellBadge>+2</CellBadge>
			<CellBadge tone="warning">run 15</CellBadge>
			<CellBadge tone="info" mono>
				v12
			</CellBadge>
		</div>
	),
};
