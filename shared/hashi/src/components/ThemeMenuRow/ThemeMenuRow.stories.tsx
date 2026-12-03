import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

import { type ThemeChoice, ThemeMenuRow } from "./ThemeMenuRow";

function AccountMenu({
	initial,
	onValueChange,
	open,
}: {
	initial: ThemeChoice;
	onValueChange(value: ThemeChoice): void;
	open?: boolean;
}) {
	const [theme, setTheme] = useState<ThemeChoice>(initial);
	return (
		<DropdownMenu defaultOpen={open}>
			<DropdownMenuTrigger render={<Button variant="outline" />}>
				Account
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="w-56">
				<DropdownMenuItem>Settings</DropdownMenuItem>
				<DropdownMenuItem>What's new</DropdownMenuItem>
				<DropdownMenuSeparator />
				<ThemeMenuRow
					value={theme}
					onValueChange={(next) => {
						setTheme(next);
						onValueChange(next);
					}}
				/>
				<DropdownMenuSeparator />
				<DropdownMenuItem>Log out</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

const meta: Meta<typeof ThemeMenuRow> = {
	title: "Components/ThemeMenuRow",
	component: ThemeMenuRow,
	parameters: { layout: "padded" },
	args: { value: "system", onValueChange: fn() },
	argTypes: {
		value: { control: "inline-radio", options: ["light", "dark", "system"] },
	},
	render: (args) => (
		<AccountMenu
			initial={args.value as ThemeChoice}
			onValueChange={args.onValueChange}
		/>
	),
};

export default meta;
type Story = StoryObj<typeof ThemeMenuRow>;

export const Default: Story = {};

export const Open: Story = {
	parameters: { docs: { story: { inline: false, iframeHeight: 260 } } },
	render: (args) => (
		<AccountMenu
			initial={args.value as ThemeChoice}
			onValueChange={args.onValueChange}
			open
		/>
	),
	play: async ({ canvas, userEvent, args }) => {
		await userEvent.click(
			await canvas.findByRole("menuitemradio", { name: "Dark" })
		);
		await expect(args.onValueChange).toHaveBeenCalledWith("dark");
		await expect(
			canvas.getByRole("menuitemradio", { name: "Dark" })
		).toHaveAttribute("aria-checked", "true");
		await expect(canvas.getByRole("menu")).toBeVisible();
	},
};
