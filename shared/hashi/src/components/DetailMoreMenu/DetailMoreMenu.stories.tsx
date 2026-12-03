import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Download, RotateCcw, Trash2 } from "lucide-react";
import { expect, fn, within } from "storybook/test";

import {
	DropdownMenuItem,
	DropdownMenuSeparator,
} from "@zenml/hashi/primitives/dropdown-menu";
import { Button } from "@zenml/hashi/primitives/button";

import { DetailMoreMenu } from "./DetailMoreMenu";

const onDelete = fn();

const runActions = (
	<>
		<DropdownMenuItem>
			<RotateCcw aria-hidden />
			Rerun
		</DropdownMenuItem>
		<DropdownMenuItem>
			<Copy aria-hidden />
			Copy run ID
		</DropdownMenuItem>
		<DropdownMenuItem>
			<Download aria-hidden />
			Download logs
		</DropdownMenuItem>
		<DropdownMenuSeparator />
		<DropdownMenuItem variant="destructive" onClick={onDelete}>
			<Trash2 aria-hidden />
			Delete run
		</DropdownMenuItem>
	</>
);

const meta = {
	title: "Components/Detail/DetailMoreMenu",
	component: DetailMoreMenu,
	parameters: { layout: "centered" },
	args: { label: "More run actions", children: runActions },
} satisfies Meta<typeof DetailMoreMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, canvasElement, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "More run actions" })
		);
		const body = within(canvasElement.ownerDocument.body);
		await userEvent.click(
			await body.findByRole("menuitem", { name: "Delete run" })
		);
		await expect(onDelete).toHaveBeenCalled();
	},
};

export const Disabled: Story = {
	args: { disabled: true },
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "More run actions" })
		).toBeDisabled();
	},
};

/** Last in the tab row's actions, after the screen's buttons */
export const InTabRow: Story = {
	render: (args) => (
		<div className="flex items-center gap-1.5">
			<Button size="sm" variant="outline">
				<RotateCcw aria-hidden />
				Rerun
			</Button>
			<DetailMoreMenu {...args} />
		</div>
	),
};

/** Always open, so the menu is captured; DetailMoreMenu owns its open state, so the story opens it */
export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 260 } } },
	play: async ({ canvas, canvasElement, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "More run actions" })
		);
		await expect(
			await within(canvasElement.ownerDocument.body).findByRole("menu")
		).toBeVisible();
	},
};
