import type { Meta, StoryObj } from "@storybook/react-vite";
import { BoxIcon, DatabaseIcon, SettingsIcon } from "lucide-react";
import { expect, fn } from "storybook/test";

import { PickedRow } from "./PickedRow";

const onChange = fn();

const meta = {
	title: "Components/PickedRow",
	component: PickedRow,
	decorators: [
		(Story) => (
			<div className="w-[400px] bg-card">
				<Story />
			</div>
		),
	],
	args: {
		icon: <SettingsIcon />,
		label: "Orchestrator",
		value: "kubernetes",
		onChange,
	},
} satisfies Meta<typeof PickedRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Change" }));
		await expect(onChange).toHaveBeenCalled();
	},
};

export const CustomChangeLabel: Story = {
	args: { changeLabel: "Pick another" },
};

export const Composed: Story = {
	render: (args) => (
		<div className="flex flex-col gap-2">
			<PickedRow {...args} />
			<PickedRow
				{...args}
				icon={<DatabaseIcon />}
				label="Artifact store"
				value="s3://forecasting-artifacts"
			/>
			<PickedRow
				{...args}
				icon={<BoxIcon />}
				label="Image"
				value="python:3.12"
			/>
		</div>
	),
};

export const KaizenOrchestrator: Story = {
	render: (args) => (
		<div data-crop="picked" className="w-[400px] bg-card">
			<PickedRow {...args} />
		</div>
	),
};
