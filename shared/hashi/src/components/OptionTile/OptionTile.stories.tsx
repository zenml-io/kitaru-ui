import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloudIcon, LayoutPanelLeftIcon, ScanSearchIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { OptionTile } from "./OptionTile";

const onClick = fn();

const meta = {
	title: "Components/OptionTile",
	component: OptionTile,
	decorators: [
		(Story) => (
			<div className="w-[400px] bg-card">
				<Story />
			</div>
		),
	],
	args: { icon: <LayoutPanelLeftIcon />, label: "Pick components", onClick },
} satisfies Meta<typeof OptionTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Pick components" })
		);
		await expect(onClick).toHaveBeenCalled();
	},
};

export const Selected: Story = { args: { selected: true } };

export const OpensFullScreen: Story = {
	args: {
		icon: <CloudIcon />,
		label: "Deploy in your cloud",
		opensFullScreen: true,
	},
};

export const Group: Story = {
	render: (args) => (
		<div className="flex flex-col gap-1.5">
			<OptionTile {...args} selected />
			<OptionTile
				{...args}
				icon={<CloudIcon />}
				label="Deploy in your cloud"
				opensFullScreen
			/>
			<OptionTile
				{...args}
				icon={<ScanSearchIcon />}
				label="Scan your cloud"
				opensFullScreen
			/>
		</div>
	),
};
