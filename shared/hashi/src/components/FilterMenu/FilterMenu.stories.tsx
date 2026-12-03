import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, screen, waitFor } from "storybook/test";

import { FilterMenu } from "./FilterMenu";

const meta = {
	title: "Components/Inbox/FilterMenu",
	component: FilterMenu,
	args: {
		label: "Status",
		options: [
			{ value: "needs-you", label: "Needs you" },
			{ value: "working", label: "Working" },
			{ value: "failed", label: "Failed" },
			{ value: "settled", label: "Done" },
		],
		value: null,
		onChange: fn(),
	},
} satisfies Meta<typeof FilterMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 03 I1: unset, a bordered field with a chevron */
export const Unset: Story = {
	play: async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Status" }));
		await userEvent.click(
			await screen.findByRole("menuitemradio", { name: "Failed" })
		);
		await expect(args.onChange).toHaveBeenCalledWith("failed");
		await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
	},
};

/** Paper 03 I2: set, on the muted ground with a remove button */
export const Set: Story = {
	args: { value: "failed" },
	play: async ({ canvas, userEvent, args }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove Status filter" })
		);
		await expect(args.onChange).toHaveBeenCalledWith(null);
	},
};

/** Owner always holds a value, so it keeps its chevron */
export const Required: Story = {
	args: {
		label: "Owner",
		options: [
			{ value: "me", label: "Me" },
			{ value: "everyone", label: "Everyone" },
		],
		value: "me",
		required: true,
	},
};

/** The toolbar of Paper 03 I2 */
export const Toolbar: Story = {
	render: () => {
		const [status, setStatus] = useState<string | null>("failed");
		const [bot, setBot] = useState<string | null>("hulk");
		return (
			<div className="flex items-center gap-2">
				<FilterMenu
					label="Owner"
					required
					value="me"
					onChange={() => undefined}
					options={[
						{ value: "me", label: "Me" },
						{ value: "everyone", label: "Everyone" },
					]}
				/>
				<FilterMenu
					label="Status"
					value={status}
					onChange={setStatus}
					options={[{ value: "failed", label: "Failed" }]}
				/>
				<FilterMenu
					label="Bot"
					value={bot}
					onChange={setBot}
					options={[{ value: "hulk", label: "Hulk" }]}
				/>
				<FilterMenu
					label="Automation"
					value={null}
					onChange={() => undefined}
					options={[{ value: "morning-check", label: "Morning check" }]}
				/>
			</div>
		);
	},
};
