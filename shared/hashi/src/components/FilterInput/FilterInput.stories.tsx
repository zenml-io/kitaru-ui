import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { FilterInput } from "./FilterInput";

const STEP_OUTPUTS = [
	"trained_model",
	"training_metrics",
	"test_dataset",
	"train_dataset",
	"feature_scaler",
];

/** A text filter for a local list, such as a resource's keys */
const meta = {
	title: "Components/List/FilterInput",
	component: FilterInput,
	args: {
		label: "Filter outputs",
		placeholder: "Filter outputs",
		value: "",
		onChange: fn(),
		className: "w-70",
	},
	render: function Render(args) {
		const [value, setValue] = useState(args.value);
		return (
			<FilterInput
				{...args}
				value={value}
				onChange={(next) => {
					setValue(next);
					args.onChange(next);
				}}
			/>
		);
	},
} satisfies Meta<typeof FilterInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ args, canvas, userEvent }) => {
		const input = canvas.getByRole("textbox", { name: "Filter outputs" });
		await userEvent.type(input, "model");
		await expect(input).toHaveValue("model");
		await expect(args.onChange).toHaveBeenLastCalledWith("model");
	},
};

export const WithValue: Story = { args: { value: "dataset" } };

/** Filtering a step's outputs, as the run detail's outputs tab does */
export const FilteringAList: Story = {
	render: function Render(args) {
		const [value, setValue] = useState("");
		const needle = value.trim().toLowerCase();
		const outputs = STEP_OUTPUTS.filter((name) => name.includes(needle));
		return (
			<div className="flex w-80 flex-col gap-3 rounded-lg border bg-card p-4">
				<FilterInput {...args} value={value} onChange={setValue} />
				<ul className="font-mono text-body">
					{outputs.map((name) => (
						<li key={name} className="py-1">
							{name}
						</li>
					))}
				</ul>
				{outputs.length ? null : (
					<p className="text-body text-muted-foreground">No outputs match</p>
				)}
			</div>
		);
	},
	args: { className: "w-full" },
	play: async ({ canvas, userEvent }) => {
		await userEvent.type(canvas.getByRole("textbox"), "dataset");
		await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
	},
};
