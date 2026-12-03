import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ListLoading, type ListLoadingColumn } from "./ListLoading";

/** The runs list's columns, as its `*-columns.ts` defines them */
const RUN_COLUMNS: readonly ListLoadingColumn[] = [
	{ label: "Run", defaultWidth: 0 },
	{ label: "Status", defaultWidth: 120 },
	{ label: "Pipeline", defaultWidth: 200, reveal: 640 },
	{ label: "Stack", defaultWidth: 160, reveal: 768 },
	{ label: "Created", defaultWidth: 140, reveal: 896 },
	{ label: "Author", defaultWidth: 140, reveal: 1024 },
];

/** The artifacts list: no column without a width, so the first takes the slack */
const ARTIFACT_COLUMNS: readonly ListLoadingColumn[] = [
	{ label: "Artifact", defaultWidth: 280 },
	{ label: "Type", defaultWidth: 140 },
	{ label: "Latest version", defaultWidth: 160, reveal: 672 },
	{ label: "Tags", defaultWidth: 200, reveal: 1152 },
];

/**
 * A list table while its first page loads. With a `view` and `columns` it
 * keeps the list's shape — toolbar, headers, placeholder rows — revealing
 * columns at the same container widths the table does; without them it
 * falls back to plain bars.
 */
const meta = {
	title: "Components/List/ListLoading",
	component: ListLoading,
	parameters: { layout: "fullscreen" },
	args: { label: "Loading runs", view: "All runs", columns: RUN_COLUMNS },
	render: (args) => (
		<div className="w-[1200px] bg-card">
			<ListLoading {...args} />
		</div>
	),
} satisfies Meta<typeof ListLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("status", { name: "Loading runs" })
		).toBeVisible();
		await expect(canvas.getByText("Author")).toBeVisible();
	},
};

/** No `columns`: the generic placeholder bars */
export const WithoutColumns: Story = {
	args: { label: "Loading stacks", view: undefined, columns: undefined },
};

/** Another list's columns; none is `defaultWidth: 0`, so the first takes the slack */
export const CustomColumns: Story = {
	args: {
		label: "Loading artifacts",
		view: "All artifacts",
		columns: ARTIFACT_COLUMNS,
	},
};

/** A narrow container reveals only the columns that fit at its width */
export const Narrow: Story = {
	render: (args) => (
		<div className="w-[560px] bg-card">
			<ListLoading {...args} />
		</div>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Status")).toBeVisible();
		await expect(canvas.getByText("Pipeline")).not.toBeVisible();
	},
};

/** `spill`: every column stays and the rows scroll sideways, as the ZenML lists do */
export const Spill: Story = {
	args: { spill: true },
	render: (args) => (
		<div className="w-[560px] bg-card">
			<ListLoading {...args} />
		</div>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Pipeline")).toBeInTheDocument();
		const rows = canvas.getByRole("status");
		await expect(rows.scrollWidth).toBeGreaterThan(rows.clientWidth);
	},
};
