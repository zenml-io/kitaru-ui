import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { RadioGroup, RadioGroupItem } from "./radio-group";

const meta: Meta<typeof RadioGroup> = {
	title: "Primitives/RadioGroup",
	component: RadioGroup,
};

export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
	args: { defaultValue: "local" },
	render: (args) => (
		<RadioGroup {...args} aria-label="Stack deployment target">
			<label className="flex cursor-pointer items-center gap-3">
				<RadioGroupItem value="local" />
				<span className="text-sm">Local stack</span>
			</label>
			<label className="flex cursor-pointer items-center gap-3">
				<RadioGroupItem value="cloud" />
				<span className="text-sm">Cloud stack</span>
			</label>
		</RadioGroup>
	),
};

export const ControlledAndDisabled: Story = {
	render: function Render() {
		const [value, setValue] = useState("aws");
		return (
			<RadioGroup
				value={value}
				onValueChange={setValue}
				aria-label="Cloud provider"
			>
				<label className="flex cursor-pointer items-center gap-3">
					<RadioGroupItem value="aws" />
					<span className="text-sm">AWS</span>
				</label>
				<label className="flex cursor-pointer items-center gap-3">
					<RadioGroupItem value="gcp" />
					<span className="text-sm">Google Cloud</span>
				</label>
				<label className="flex items-center gap-3 opacity-50">
					<RadioGroupItem value="azure" disabled />
					<span className="text-sm">Azure (unavailable)</span>
				</label>
			</RadioGroup>
		);
	},
};
