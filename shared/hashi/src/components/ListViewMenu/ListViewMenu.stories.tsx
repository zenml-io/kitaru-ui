import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import { ListViewMenu } from "./ListViewMenu";

const RUN_VIEWS = ["All runs", "Failed runs", "Scheduled runs"] as const;

/**
 * The toolbar's View menu. With `label` it offers the list's one view (picking
 * it clears the filters); with `views` it switches between them, checking the
 * active one.
 */
// Annotated rather than `satisfies`: the props are a union, so stories that
// render their own menu would otherwise have to restate every arg.
const meta: Meta<typeof ListViewMenu> = {
	title: "Components/List/ListViewMenu",
	component: ListViewMenu,
	args: {
		trigger: (
			<Button variant="outline" size="sm">
				All stacks
			</Button>
		),
		label: "All stacks",
		onSelect: fn(),
	},
};

export default meta;
type Story = StoryObj<typeof ListViewMenu>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "All stacks" }));
		await userEvent.click(
			await screen.findByRole("menuitem", { name: "All stacks" })
		);
		await expect("onSelect" in args && args.onSelect).toHaveBeenCalledOnce();
	},
};

/** Several views: the active one is checked, picking another switches to it */
export const Views: Story = {
	render: function Render() {
		const [active, setActive] = useState<string>(RUN_VIEWS[0]);
		return (
			<ListViewMenu
				trigger={
					<Button variant="outline" size="sm">
						{active}
					</Button>
				}
				views={RUN_VIEWS.map((label) => ({
					label,
					active: label === active,
					onSelect: () => setActive(label),
				}))}
			/>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "All runs" }));
		await userEvent.click(
			await screen.findByRole("menuitemcheckbox", { name: "Failed runs" })
		);
		await expect(
			canvas.getByRole("button", { name: "Failed runs" })
		).toBeVisible();
	},
};

/** In the list toolbar, wrapping its View control */
export const InToolbar: Story = {
	render: function Render() {
		const [active, setActive] = useState<string>(RUN_VIEWS[0]);
		return (
			<div className="w-[720px] bg-card">
				<TableToolbar
					view={active}
					renderControl={(control, element) =>
						control === "view" ? (
							<ListViewMenu
								trigger={element}
								views={RUN_VIEWS.map((label) => ({
									label,
									active: label === active,
									onSelect: () => setActive(label),
								}))}
							/>
						) : (
							element
						)
					}
				/>
			</div>
		);
	},
};

/** The menu open on its views */
export const Open: Story = {
	...Views,
	parameters: { docs: { story: { inline: false, iframeHeight: 220 } } },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "All runs" }));
		await expect(
			await screen.findByRole("menuitemcheckbox", { name: "All runs" })
		).toBeChecked();
	},
};
