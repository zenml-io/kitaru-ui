import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlusIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { FilterChip } from "@zenml/hashi/components/FilterChip";
import { TableFooter } from "@zenml/hashi/components/TableFooter";
import { TableToolbar } from "./TableToolbar";

const meta = {
	title: "Components/TableToolbar",
	component: TableToolbar,
	parameters: { layout: "padded" },
	args: { view: "All runs", onView: fn(), onFilter: fn(), onDisplay: fn() },
	render: (args) => (
		<div className="w-[1366px] bg-card">
			<TableToolbar {...args} />
		</div>
	),
} satisfies Meta<typeof TableToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "View All runs" })
		);
		await expect(args.onView).toHaveBeenCalledOnce();
		await userEvent.click(canvas.getByRole("button", { name: "Filter" }));
		await expect(args.onFilter).toHaveBeenCalledOnce();
		await userEvent.click(canvas.getByRole("button", { name: "Display" }));
		await expect(args.onDisplay).toHaveBeenCalledOnce();
	},
};

export const WithPrimary: Story = {
	args: {
		primary: {
			label: "New run",
			icon: <PlusIcon aria-hidden className="size-3.5" />,
			onClick: fn(),
		},
	},
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "New run" }));
		await expect(args.primary?.onClick).toHaveBeenCalledOnce();
	},
};

export const NarrowWithPrimary: Story = {
	args: WithPrimary.args,
	render: (args) => (
		<div className="w-[326px] bg-card">
			<TableToolbar {...args} />
		</div>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("button", { name: "New run" })).toBeVisible();
		await expect(canvas.getByText("New run")).not.toBeVisible();
		await expect(canvas.getByText("Display")).not.toBeVisible();
	},
};

export const ExtraControls: Story = {
	args: {
		viewLabel: "Saved view",
		view: "Failed runs",
		children: (
			<Button type="button" variant="ghost" size="sm" className="text-body">
				Clear filters
			</Button>
		),
	},
};

export const Modified: Story = {
	args: { modified: true },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "View All runs (unsaved changes)" })
		).toBeVisible();
	},
};

export const WithFilterChips: Story = {
	args: {
		modified: true,
		children: (
			<>
				<FilterChip label="Created" value="Last 7 days" onRemove={fn()} />
				<FilterChip label="Stack" value="gcp-prod" onRemove={fn()} />
			</>
		),
	},
};

export const Composed: Story = {
	render: (args) => (
		<div className="w-[720px] bg-card">
			<TableToolbar {...args} view="Failed runs" />
			<p className="px-5 py-8 text-body text-muted-foreground">
				No failed runs in this workspace.
			</p>
			<TableFooter updated="Updated 12s ago" range="0 of 0" />
		</div>
	),
};

export const KaizenRuns: Story = {
	render: (args) => (
		<div data-crop="toolbar" className="w-[1366px] bg-card">
			<TableToolbar {...args} />
		</div>
	),
};

export const KaizenRunsNarrow: Story = {
	render: (args) => (
		<div data-crop="toolbar-narrow" className="w-[326px] bg-card">
			<TableToolbar {...args} />
		</div>
	),
};

export const KaizenFiltered: Story = {
	args: WithFilterChips.args,
	render: (args) => (
		<div data-crop="toolbar-chips" className="w-[1358px] bg-card">
			<TableToolbar {...args} />
		</div>
	),
};

export const WrappedControls: Story = {
	args: { primary: { label: "New run", icon: <PlusIcon aria-hidden /> } },
	render: (args) => (
		<div className="w-[1366px] bg-card">
			<TableToolbar
				{...args}
				renderControl={(control, element) => (
					<span data-control={control} className="contents">
						{element}
					</span>
				)}
			/>
		</div>
	),
	play: async ({ canvasElement }) => {
		const wrapped = [
			...canvasElement.querySelectorAll<HTMLElement>("[data-control]"),
		];
		await expect(wrapped.map((node) => node.dataset.control)).toEqual([
			"view",
			"filter",
			"display",
			"primary",
		]);
		for (const node of wrapped) {
			await expect(node.querySelector("button")).not.toBeNull();
		}
	},
};
