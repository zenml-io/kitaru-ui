import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { FilterChip } from "./FilterChip";

const meta = {
	title: "Components/FilterChip",
	component: FilterChip,
	args: { label: "Stack", value: "gcp-prod", onRemove: fn() },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove Stack filter" })
		);
		await expect(args.onRemove).toHaveBeenCalledOnce();
	},
};

const APPLIED = [
	{ label: "Created", value: "Last 7 days" },
	{ label: "Stack", value: "gcp-prod" },
	{ label: "Status", value: "Failed" },
];

/** Applied filters as they sit in the toolbar, each one removable. */
export const Several: Story = {
	render: function Render() {
		const [chips, setChips] = useState(APPLIED);
		return (
			<div className="flex items-center gap-2">
				{chips.map((chip) => (
					<FilterChip
						key={chip.label}
						{...chip}
						onRemove={() =>
							setChips((current) =>
								current.filter((item) => item.label !== chip.label)
							)
						}
					/>
				))}
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove Created filter" })
		);
		await expect(canvas.queryByText("Last 7 days")).toBeNull();
		await expect(canvas.getByText("gcp-prod")).toBeVisible();
	},
};
