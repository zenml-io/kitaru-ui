import type { Meta, StoryObj } from "@storybook/react-vite";

import { Input } from "@zenml/hashi/primitives/input";
import { Textarea } from "@zenml/hashi/primitives/textarea";

import { BOT_FORM } from "../../storybook/fixtures";
import { Field } from "./Field";

const meta = {
	title: "Components/Field",
	component: Field,
	args: {
		label: BOT_FORM.name.label,
		children: (id, control) => (
			<Input id={id} {...control} placeholder={BOT_FORM.name.placeholder} />
		),
	},
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHelp: Story = {
	args: {
		label: BOT_FORM.identifier.label,
		help: BOT_FORM.identifier.help,
		children: (id) => (
			<Input
				id={id}
				placeholder={BOT_FORM.identifier.placeholder}
				className="font-mono"
			/>
		),
	},
};

/** A validation message replaces the helper copy and marks the control invalid. */
export const WithError: Story = {
	args: {
		label: BOT_FORM.identifier.label,
		help: BOT_FORM.identifier.help,
		error: "Enter an identifier.",
		children: (id, control) => (
			<Input
				id={id}
				{...control}
				placeholder={BOT_FORM.identifier.placeholder}
				className="font-mono"
			/>
		),
	},
};

/** The same label wrapper can compose a multiline instruction control. */
export const Instructions: Story = {
	args: {
		label: BOT_FORM.instructions.label,
		help: <span>{BOT_FORM.sections.instructions.help}</span>,
		children: (id) => (
			<Textarea
				id={id}
				rows={6}
				placeholder={BOT_FORM.instructions.placeholder}
				className="font-mono text-label leading-5 md:text-label md:leading-5"
			/>
		),
	},
};

export const KaizenField: Story = {
	args: {
		children: (id) => (
			<Input id={id} placeholder={BOT_FORM.name.placeholder} autoFocus />
		),
	},
	render: (args) => (
		<div data-crop="field" className="w-[407px]">
			<Field {...args} />
		</div>
	),
};
