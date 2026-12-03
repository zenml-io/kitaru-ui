import type { Meta, StoryObj } from "@storybook/react-vite";

import { TruncationHints } from "./TruncationHints";

const meta: Meta<typeof TruncationHints> = {
	title: "Components/TruncationHints",
	component: TruncationHints,
	parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof TruncationHints>;

/** Hover each line: only the ones an ellipsis or clamp cuts show their whole text */
export const Default: Story = {
	render: () => (
		<div className="flex w-48 flex-col gap-3 text-sm">
			<TruncationHints />
			<span className="truncate font-mono">inventory_snapshot_2026_10_19</span>
			<span className="truncate">Fits</span>
			<p className="line-clamp-2">
				Passes when every refund decision cites the policy version in force on
				the order date, and fails otherwise.
			</p>
		</div>
	),
};
