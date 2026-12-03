import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { FeedbackThumbs, type FeedbackRating } from "./FeedbackThumbs";

const labels = {
	group: "Rate this chat",
	up: "Helpful",
	down: "Not helpful",
	undo: "Remove rating",
};

const meta = {
	title: "Components/FeedbackThumbs",
	component: FeedbackThumbs,
	args: { rating: null, onRate: fn(), labels },
} satisfies Meta<typeof FeedbackThumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unrated: Story = {
	play: async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Helpful" }));
		await expect(args.onRate).toHaveBeenCalledWith("up");
	},
};

export const Rated: Story = {
	args: { rating: "up" },
};

/** Press a thumb, then press it again to take the rating back */
export const Interactive: Story = {
	render: function Render(args) {
		const [rating, setRating] = useState<FeedbackRating | null>(null);
		return <FeedbackThumbs {...args} rating={rating} onRate={setRating} />;
	},
	play: async ({ canvas, userEvent }) => {
		const up = canvas.getByRole("button", { name: "Helpful" });
		await userEvent.click(up);
		await expect(up).toHaveAttribute("aria-pressed", "true");
		await userEvent.click(up);
		await expect(up).toHaveAttribute("aria-pressed", "false");
	},
};
