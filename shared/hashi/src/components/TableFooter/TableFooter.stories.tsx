import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";

import { TableFooter } from "./TableFooter";

const meta = {
	title: "Components/TableFooter",
	component: TableFooter,
	parameters: { layout: "padded" },
	args: { updated: "Updated 12s ago", range: "1–6 of 482", onNext: fn() },
	render: (args) => (
		<div className="w-[1366px] bg-card">
			<TableFooter {...args} />
		</div>
	),
} satisfies Meta<typeof TableFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await expect(
			canvas.getByRole("button", { name: "Previous page" })
		).toBeDisabled();
		await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
		await expect(args.onNext).toHaveBeenCalledOnce();
	},
};

export const MiddlePage: Story = {
	args: { range: "7–12 of 482", onPrevious: fn() },
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Previous page" })
		);
		await expect(args.onPrevious).toHaveBeenCalledOnce();
	},
};

export const LastPage: Story = {
	args: { range: "481–482 of 482", onPrevious: fn(), onNext: undefined },
};

export const SinglePage: Story = {
	args: { range: "1–6 of 6", onNext: undefined },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "Previous page" })
		).toBeDisabled();
		await expect(
			canvas.getByRole("button", { name: "Next page" })
		).toBeDisabled();
	},
};

export const CustomLabels: Story = {
	args: { labels: { previous: "Earlier runs", next: "Later runs" } },
};

export const Composed: Story = {
	render: function Render(args) {
		const [page, setPage] = useState(0);
		return (
			<div className="w-[720px] bg-card">
				<p className="border-b border-border px-5 py-4 text-body">
					Pipeline run history
				</p>
				<TableFooter
					{...args}
					range={page === 0 ? "1–6 of 12" : "7–12 of 12"}
					onPrevious={page > 0 ? () => setPage(0) : undefined}
					onNext={page === 0 ? () => setPage(1) : undefined}
				/>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
		await expect(canvas.getByText("7–12 of 12")).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Next page" })
		).toBeDisabled();
		await userEvent.click(
			canvas.getByRole("button", { name: "Previous page" })
		);
		await expect(canvas.getByText("1–6 of 12")).toBeVisible();
	},
};

export const KaizenRuns: Story = {
	render: (args) => (
		<div data-crop="footer" className="w-[1366px] bg-card">
			<TableFooter {...args} />
		</div>
	),
};

export const KaizenRunsNarrow: Story = {
	render: (args) => (
		<div data-crop="footer-narrow" className="w-[326px] bg-card">
			<TableFooter {...args} />
		</div>
	),
};

export const WrappedControls: Story = {
	render: (args) => (
		<div className="w-[1366px] bg-card">
			<TableFooter
				{...args}
				renderControl={(control, element) => (
					<span data-control={control} className="contents">
						{element}
					</span>
				)}
			/>
		</div>
	),
	play: async ({ args, canvas, canvasElement, userEvent }) => {
		const wrapped = [
			...canvasElement.querySelectorAll<HTMLElement>("[data-control]"),
		];
		await expect(wrapped.map((node) => node.dataset.control)).toEqual([
			"previous",
			"next",
		]);
		await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
		await expect(args.onNext).toHaveBeenCalledOnce();
	},
};

export const CursorPage: Story = {
	args: { range: undefined, onPrevious: fn() },
	play: async ({ canvas }) => {
		await expect(canvas.queryByText(/ of /)).toBeNull();
		await expect(
			canvas.getByRole("button", { name: "Next page" })
		).toBeEnabled();
	},
};

/** The start slot takes any content, e.g. a list's legend */
export const WithLegend: Story = {
	args: {
		updated: (
			<span className="flex items-center gap-4">
				<span>Org admin</span>
				<span>Through a team</span>
			</span>
		),
	},
};
