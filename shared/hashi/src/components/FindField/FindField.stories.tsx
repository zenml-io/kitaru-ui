import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { FindField } from "./FindField";

const meta: Meta<typeof FindField> = {
	title: "Components/FindField",
	component: FindField,
	parameters: { layout: "padded" },
	args: { label: "Find or ask", onOpen: fn() },
};

export default meta;
type Story = StoryObj<typeof FindField>;

export const Default: Story = {};

export const Narrow: Story = {
	render: (args) => (
		<div className="@container w-[600px] max-w-full">
			<FindField {...args} />
		</div>
	),
};

export const PageActions: Story = {
	render: (args) => (
		<div className="@container w-[1367px] max-w-full">
			<div className="flex items-center justify-end gap-2">
				<Button size="sm">New automation</Button>
				<FindField {...args} />
			</div>
		</div>
	),
};

export const KaizenDefault: Story = {
	render: (args) => (
		<span data-crop="find-field">
			<FindField {...args} />
		</span>
	),
};
