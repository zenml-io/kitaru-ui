import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { ScreenStill } from "./ScreenStill";

const page = `data:image/svg+xml;utf8,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800"><rect width="1280" height="800" fill="#F1EEE8"/><rect x="60" y="60" width="300" height="24" rx="4" fill="#DCD7CF"/><rect x="60" y="120" width="1160" height="56" rx="6" fill="#fff"/><rect x="60" y="200" width="1160" height="56" rx="6" fill="#fff"/></svg>'
)}`;

const meta = {
	title: "Components/Dock/ScreenStill",
	component: ScreenStill,
	decorators: [
		(Story) => (
			<div className="w-[407px] bg-card">
				<Story />
			</div>
		),
	],
	args: { src: page, label: "Policy lookup page", time: "09:04" },
} satisfies Meta<typeof ScreenStill>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 07 B4 */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("img", { name: "Policy lookup page" })
		).toBeVisible();
	},
};

export const Openable: Story = {
	args: { onOpen: fn() },
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button"));
		await expect(args.onOpen).toHaveBeenCalled();
	},
};
