import type { Meta, StoryObj } from "@storybook/react-vite";

import { Field } from "@zenml/hashi/components/Field";
import { Input } from "@zenml/hashi/primitives/input";

import { BOT_FORM } from "../../storybook/fixtures";
import { FormSection } from "./FormSection";

const meta = {
	title: "Components/FormSection",
	component: FormSection,
	args: {
		...BOT_FORM.sections.details,
		children: (
			<>
				<Field label={BOT_FORM.name.label}>
					{(id) => (
						<Input id={id} placeholder={BOT_FORM.name.placeholder} autoFocus />
					)}
				</Field>
				<Field
					label={BOT_FORM.identifier.label}
					help={BOT_FORM.identifier.help}
				>
					{(id) => (
						<Input
							id={id}
							placeholder={BOT_FORM.identifier.placeholder}
							className="font-mono"
						/>
					)}
				</Field>
				<Field
					label={BOT_FORM.description.label}
					help={BOT_FORM.description.help}
				>
					{(id) => (
						<Input id={id} placeholder={BOT_FORM.description.placeholder} />
					)}
				</Field>
			</>
		),
	},
	render: (args) => (
		<div data-crop="form-section" className="w-[407px]">
			<FormSection {...args} />
		</div>
	),
} satisfies Meta<typeof FormSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The New Bot Details section, composed from three labeled inputs. */
export const Default: Story = {};
export const KaizenDetails: Story = {};

export const WithoutHelp: Story = {
	args: { help: undefined },
};
