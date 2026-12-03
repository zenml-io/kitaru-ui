import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { FailedRunTable } from "./FailedRunTable";

const meta = {
	title: "Components/FailedRunTable",
	component: FailedRunTable,
	args: {
		label: "Failed runs",
		rows: [
			{
				run: "training_pipeline #412",
				where: "evaluate · OOMKilled",
				when: "Oct 15",
			},
			{
				run: "training_pipeline #409",
				where: "evaluate · OOMKilled",
				when: "Oct 13",
			},
			{
				run: "training_pipeline #405",
				where: "evaluate · OOMKilled",
				when: "Oct 12",
			},
		],
	},
} satisfies Meta<typeof FailedRunTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
	},
};
