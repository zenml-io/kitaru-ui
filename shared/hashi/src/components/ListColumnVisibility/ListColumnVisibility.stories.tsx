import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen } from "storybook/test";

import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import {
	ListColumnVisibility,
	ListColumnsButton,
} from "./ListColumnVisibility";

/** The stacks list's toggleable columns (Name is always shown) */
const STACK_COLUMNS = [
	{ key: "orchestrator", label: "Orchestrator" },
	{ key: "artifact_store", label: "Artifact store" },
	{ key: "container_registry", label: "Container registry" },
	{ key: "created", label: "Created" },
	{ key: "author", label: "Author" },
];

/**
 * The list toolbar's Columns control: a menu of checkboxes, one per column
 * the user can hide. The caller owns the `hidden` set.
 */
const meta = {
	title: "Components/List/ListColumnVisibility",
	component: ListColumnVisibility,
	subcomponents: { ListColumnsButton },
	args: {
		columns: STACK_COLUMNS,
		hidden: new Set(["container_registry", "author"]),
		onToggleColumn: fn(),
	},
	render: function Render(args) {
		const [hidden, setHidden] = useState(args.hidden);
		return (
			<div className="flex w-96 justify-end">
				<ListColumnVisibility
					{...args}
					hidden={hidden}
					onToggleColumn={(key, visible) => {
						setHidden((current) => {
							const next = new Set(current);
							if (visible) next.delete(key);
							else next.add(key);
							return next;
						});
						args.onToggleColumn(key, visible);
					}}
				/>
			</div>
		);
	},
} satisfies Meta<typeof ListColumnVisibility>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
		const author = await screen.findByRole("menuitemcheckbox", {
			name: "Author",
		});
		await expect(author).not.toBeChecked();
		await userEvent.click(author);
		await expect(args.onToggleColumn).toHaveBeenCalledWith("author", true);
	},
};

export const AllVisible: Story = { args: { hidden: new Set() } };

/** The bare trigger, as the loading list shows it disabled */
export const ColumnsButtonDisabled: Story = {
	render: () => <ListColumnsButton disabled />,
};

/** In the list toolbar, as its Display control */
export const InToolbar: Story = {
	render: function Render(args) {
		const [hidden, setHidden] = useState(args.hidden);
		return (
			<div className="w-[960px] bg-card">
				<TableToolbar
					view="All stacks"
					renderControl={(control, element) =>
						control === "display" ? (
							<ListColumnVisibility
								columns={args.columns}
								hidden={hidden}
								onToggleColumn={(key, visible) =>
									setHidden((current) => {
										const next = new Set(current);
										if (visible) next.delete(key);
										else next.add(key);
										return next;
									})
								}
							/>
						) : control === "filter" ? null : (
							element
						)
					}
				/>
			</div>
		);
	},
};

/** The menu open, two columns hidden */
export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Columns" }));
		await expect(
			await screen.findByRole("menuitemcheckbox", { name: "Orchestrator" })
		).toBeChecked();
	},
};
