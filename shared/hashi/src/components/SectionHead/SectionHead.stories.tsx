import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SectionHead, SectionHeadLink } from "./SectionHead";

const meta = {
	title: "Components/Overview/SectionHead",
	component: SectionHead,
	args: { title: "Needs you" },
	decorators: [
		(Story) => (
			<div className="w-[480px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SectionHead>;

export default meta;
type Story = StoryObj<typeof meta>;

const onAll = fn();

/** Paper 02 H1: title, count and the link to every chat that needs you */
export const WithCount: Story = {
	args: {
		count: 4,
		action: <SectionHeadLink onClick={onAll}>All</SectionHeadLink>,
	},
	play: async ({ canvas, userEvent }) => {
		await expect(
			canvas.getByRole("heading", { name: "Needs you" })
		).toBeInTheDocument();
		await userEvent.click(canvas.getByRole("button", { name: "All" }));
		await expect(onAll).toHaveBeenCalledOnce();
	},
};

export const LinkOnly: Story = {
	args: {
		title: "Automations",
		action: <SectionHeadLink>All automations</SectionHeadLink>,
	},
};

export const TitleOnly: Story = { args: { title: "This week" } };
