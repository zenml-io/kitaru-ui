import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { IdValue } from "./IdValue";

const RUN_ID = "4f2a9c1e-8b7d-4e3a-9f6c-2d1b0a9e8c7f";

/**
 * A resource's ID as a Property value: the full ID in mono, truncating with
 * the whole ID as its title, then a Copy ID button.
 */
const meta = {
	title: "Components/IdValue",
	component: IdValue,
	args: { id: RUN_ID, size: "icon-sm" },
	argTypes: {
		size: { control: "inline-radio", options: ["icon-sm", "icon-xs"] },
	},
	render: (args) => (
		<div className="flex w-96 items-center gap-1">
			<IdValue {...args} />
		</div>
	),
} satisfies Meta<typeof IdValue>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText(RUN_ID)).toHaveAttribute("title", RUN_ID);
		await expect(canvas.getByRole("button", { name: "Copy ID" })).toBeVisible();
	},
};

/** The dense drawer's button */
export const ExtraSmall: Story = { args: { size: "icon-xs" } };

/** A narrow row truncates the ID; its title keeps the whole */
export const Truncated: Story = {
	render: (args) => (
		<div className="flex w-48 items-center gap-1">
			<IdValue {...args} />
		</div>
	),
};

/** A run's properties, as the run detail lists them */
export const InPropertyList: Story = {
	render: (args) => (
		<div className="w-96 rounded-lg border bg-card p-4">
			<PropertyList variant="inline" className="flex flex-col gap-3">
				<Property label="ID" value={<IdValue {...args} />} />
				<Property label="Pipeline" value="churn_scoring" />
				<Property label="Stack" value="gcp-prod" />
			</PropertyList>
		</div>
	),
};
