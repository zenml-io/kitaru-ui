import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ChipInput } from "./ChipInput";

const meta = {
	title: "Components/Settings/ChipInput",
	component: ChipInput,
	args: {
		values: ["pypi.org", "github.com"],
		onChange: () => undefined,
		label: "Allowed domains",
		placeholder: "Add domain",
	},
	decorators: [
		(Story) => (
			<div className="w-[408px]">
				<Story />
			</div>
		),
	],
	render: function Render(args) {
		const [values, setValues] = useState(args.values);
		return <ChipInput {...args} values={values} onChange={setValues} />;
	},
} satisfies Meta<typeof ChipInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 06 S2's allowed domains */
export const Domains: Story = {
	play: async ({ canvas, userEvent }) => {
		const field = canvas.getByRole("textbox", { name: "Allowed domains" });
		await userEvent.type(field, "huggingface.co{Enter}");
		await expect(canvas.getByText("huggingface.co")).toBeInTheDocument();
		await userEvent.type(field, "{Backspace}");
		await expect(canvas.queryByText("huggingface.co")).not.toBeInTheDocument();
		await userEvent.click(
			canvas.getByRole("button", { name: "Remove pypi.org" })
		);
		await expect(canvas.queryByText("pypi.org")).not.toBeInTheDocument();
	},
};

export const Empty: Story = { args: { values: [] } };
