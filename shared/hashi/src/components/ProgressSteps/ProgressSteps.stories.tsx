import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ProgressSteps } from "./ProgressSteps";

const meta = {
	title: "Components/Dock/ProgressSteps",
	component: ProgressSteps,
	decorators: [
		(Story) => (
			<div className="w-[268px] bg-card">
				<Story />
			</div>
		),
	],
	args: {
		label: "Progress",
		steps: [
			{
				id: "1",
				label: "Picked 40 past good sessions as a regression set",
				state: "done",
			},
			{
				id: "2",
				label: "Changed the timeout fallback in returns_agent/agent.py",
				state: "done",
			},
			{
				id: "3",
				label: "Replaying 48 sessions",
				state: "current",
				meta: "31 of 48",
			},
			{
				id: "4",
				label: "Open a draft PR with the before and after",
				state: "pending",
			},
		],
	},
} satisfies Meta<typeof ProgressSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		const current = canvas
			.getAllByRole("listitem")
			.find((item) => item.getAttribute("aria-current") === "step");
		await expect(current).toHaveTextContent(
			"In progress: Replaying 48 sessions"
		);
	},
};

export const AllDone: Story = {
	args: {
		steps: [
			{ id: "1", label: "Ran pytest tests/test_refunds.py -q", state: "done" },
			{ id: "2", label: "Called lookup_policy", state: "done" },
		],
	},
};
