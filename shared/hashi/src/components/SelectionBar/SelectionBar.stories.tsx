import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import { SelectionBar } from "./SelectionBar";

const actions = (
	<>
		<Button
			type="button"
			variant="outline"
			size="sm"
			className="h-7 border-border bg-transparent text-body font-normal text-foreground transition-none active:scale-100 @max-2xl:hidden dark:bg-transparent"
		>
			Add tags
		</Button>
		<Button
			type="button"
			variant="outline"
			size="sm"
			className="h-7 border-border bg-transparent text-body font-normal text-destructive-text transition-none active:scale-100 @max-2xl:hidden dark:bg-transparent"
		>
			Delete
		</Button>
		<Button type="button" size="sm" className="h-7 px-3 text-body">
			Compare
		</Button>
	</>
);

const meta = {
	title: "Components/SelectionBar",
	component: SelectionBar,
	parameters: { layout: "padded" },
	args: { count: 1, total: 482, onSelectAll: fn(), onClear: fn(), actions },
	render: (args) => (
		<div className="w-[1366px] bg-card">
			<SelectionBar {...args} />
		</div>
	),
} satisfies Meta<typeof SelectionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		const checkbox = canvas.getByRole("checkbox", { name: "Clear selection" });
		await expect(checkbox).toBePartiallyChecked();
		await userEvent.click(
			canvas.getByRole("button", { name: "Select all 482" })
		);
		await expect(args.onSelectAll).toHaveBeenCalledOnce();
		await userEvent.click(checkbox);
		await expect(args.onClear).toHaveBeenCalledTimes(1);
		await userEvent.keyboard("{Escape}");
		await expect(args.onClear).toHaveBeenCalledTimes(2);
		await userEvent.click(
			canvas.getByRole("button", { name: "Clear selection" })
		);
		await expect(args.onClear).toHaveBeenCalledTimes(3);
	},
};

export const AllSelected: Story = { args: { count: 482 } };

export const CustomLabels: Story = {
	args: {
		labels: {
			selected: (count) => `${count} run chosen`,
			selectAll: (total) => `Choose all ${total} runs`,
			clear: "Deselect runs",
		},
	},
};

export const CustomActions: Story = {
	args: {
		actions: (
			<Button type="button" variant="outline" size="sm" className="text-body">
				Export selected runs
			</Button>
		),
	},
};

export const Composed: Story = {
	render: function Render(args) {
		const [count, setCount] = useState(args.count);
		return (
			<div className="w-[900px] bg-card">
				{count > 0 ? (
					<SelectionBar
						{...args}
						count={count}
						onClear={() => setCount(0)}
						onSelectAll={() => setCount(args.total)}
					/>
				) : (
					<TableToolbar view="All runs" />
				)}
				<div className="flex items-center justify-between px-5 py-4 text-body">
					<span>orders_forecast_training #214</span>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="text-body"
						onClick={() => setCount(1)}
					>
						Select run #214
					</Button>
				</div>
			</div>
		);
	},
};

export const KaizenOne: Story = {
	render: (args) => (
		<div data-crop="selection" className="w-[1366px] bg-card">
			<SelectionBar {...args} />
		</div>
	),
};
