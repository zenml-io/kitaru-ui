import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { KeyField } from "./KeyField";

const meta = {
	title: "Components/Bots/KeyField",
	component: KeyField,
	args: {
		label: "ZenML Pro API key",
		value: "",
		onChange: () => undefined,
		placeholder: "ZENPROKEY_…",
		help: "Stored, and never shown again",
	},
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: (args) => {
		const [value, setValue] = useState(args.value);
		return <KeyField {...args} value={value} onChange={setValue} />;
	},
} satisfies Meta<typeof KeyField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 05 B2: a new bot pastes its key once */
export const Empty: Story = {};

/** Paper 05 B3: the key is stored; whether one is set needs the backend (gap report S12 #5) */
export const Stored: Story = {
	args: { stored: true, note: "Needs backend" },
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Replace ZenML Pro API key" })
		);
		await expect(canvas.getByLabelText("ZenML Pro API key")).toHaveFocus();
	},
};
