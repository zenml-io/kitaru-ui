import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { DangerZone } from "./DangerZone";

const onAction = fn();

const meta = {
	title: "Components/DangerZone",
	component: DangerZone,
	args: {
		description: "Deletes acme, its workspaces and all their data.",
		actionLabel: "Delete organization",
		onAction,
	},
	decorators: [
		(Story) => (
			<div className="w-[760px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DangerZone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Delete organization" })
		);
		await expect(onAction).toHaveBeenCalled();
	},
};

export const Workspace: Story = {
	args: {
		description:
			"Deletes the prod workspace with its runs, artifacts and models. Members keep their organization access.",
		actionLabel: "Delete workspace",
	},
};

export const CustomCaption: Story = {
	args: {
		caption: "Leave organization",
		description: "You lose access to acme and everything in it.",
		actionLabel: "Leave acme",
	},
};

export const Narrow: Story = {
	decorators: [
		(Story) => (
			<div className="w-[360px]">
				<Story />
			</div>
		),
	],
};

export const KaizenOrg: Story = {
	render: (args) => (
		<div data-crop="danger" className="w-[760px]">
			<DangerZone {...args} />
		</div>
	),
};
