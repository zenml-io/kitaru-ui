import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxTrigger,
	ComboboxValue,
} from "./combobox";

const options = [
	{ value: "apple", label: "Apple" },
	{ value: "pear", label: "Pear" },
	{ value: "orange", label: "Orange" },
];

type ExampleProps = {
	disabled?: boolean;
	inputOnly?: boolean;
	defaultOpen?: boolean;
	empty?: boolean;
};

function Example({
	disabled = false,
	inputOnly = false,
	defaultOpen = false,
	empty = false,
}: ExampleProps) {
	const [selected, setSelected] = useState<(typeof options)[number] | null>(
		empty ? null : options[0]
	);
	return (
		<Combobox
			items={empty ? [] : options}
			value={selected}
			onValueChange={setSelected}
			disabled={disabled}
			defaultOpen={defaultOpen}
		>
			{inputOnly ? (
				<ComboboxInput
					aria-label="Choose a fruit"
					placeholder="Choose a fruit"
				/>
			) : (
				<ComboboxTrigger aria-label="Choose a fruit">
					<ComboboxValue placeholder="Choose a fruit" />
				</ComboboxTrigger>
			)}
			<ComboboxContent aria-label="Fruit options">
				{!inputOnly && (
					<ComboboxInput
						aria-label="Search fruits"
						placeholder="Search fruits..."
					/>
				)}
				<ComboboxEmpty>No fruits found.</ComboboxEmpty>
				<ComboboxList>
					{(item: (typeof options)[number]) => (
						<ComboboxItem key={item.value} value={item}>
							{item.label}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
}

const meta: Meta<typeof Example> = {
	title: "Primitives/Combobox",
	component: Example,
	args: { disabled: false, inputOnly: false, empty: false },
	parameters: {
		docs: {
			description: {
				component:
					"Searchable single selection using Base UI. Popup search preserves label filtering and stable values. Figma counterpart pending migration design decision.",
			},
		},
	},
};

export default meta;
type Story = StoryObj<typeof Example>;
export const Default: Story = { render: (args) => <Example {...args} /> };
export const AutocompleteInput: Story = {
	args: { inputOnly: true },
	render: (args) => <Example {...args} />,
};
export const Disabled: Story = {
	args: { disabled: true },
	render: (args) => <Example {...args} />,
};
export const Empty: Story = {
	args: { empty: true },
	render: (args) => <Example {...args} />,
};
export const Open: Story = {
	render: (args) => <Example {...args} defaultOpen />,
	parameters: { docs: { story: { inline: false, iframeHeight: 300 } } },
};
