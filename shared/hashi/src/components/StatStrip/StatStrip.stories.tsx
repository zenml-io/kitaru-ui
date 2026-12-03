import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";

import { StatStrip } from "./StatStrip";

const tiles = [
	{ label: "Chats", value: 38 },
	{ label: "Needs you", value: 4 },
	{ label: "Failed", value: 2 },
	{ label: "Done", value: 27 },
];

const meta = {
	title: "Components/Overview/StatStrip",
	component: StatStrip,
	args: {
		tiles,
		footnote: "Counted from this week's chats",
	},
	decorators: [
		(Story) => (
			<div className="w-[1000px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof StatStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 02 H1, This week */
export const ThisWeek: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Done")).toBeInTheDocument();
		await expect(canvas.getAllByRole("term")).toHaveLength(4);
	},
};

/** Answering a question takes one off Needs you; the count rolls down */
export const Change: Story = {
	render: function Render(args) {
		const [needsYou, setNeedsYou] = useState(4);
		return (
			<div className="flex flex-col gap-3">
				<StatStrip
					{...args}
					tiles={tiles.map((tile) =>
						tile.label === "Needs you" ? { ...tile, value: needsYou } : tile
					)}
				/>
				<button
					type="button"
					className="self-start"
					onClick={() => setNeedsYou((value) => value - 1)}
				>
					Answer one
				</button>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Answer one" }));
		// The rolling glyphs are hidden from screen readers; the full value is read once
		await expect(
			canvas.getAllByRole("definition")[1]?.querySelector(".sr-only")
		).toHaveTextContent("3");
	},
};

/** Paper S1, Big number tile: toned numbers and a hint on one tile */
export const Toned: Story = {
	args: {
		tiles: [
			{ label: "New", value: 1, tone: "focus" },
			{ label: "Recurring", value: 2 },
			{ label: "Resolved", value: 1, tone: "good" },
			{ label: "Expected", value: 1, hint: "Policy check skipped" },
		],
		footnote: undefined,
	},
	play: async ({ canvas }) => {
		await expect(canvas.getByText("Expected")).toBeInTheDocument();
	},
};

/** The small size, for a slot such as an insight card's header */
export const Small: Story = {
	args: { tiles: tiles.slice(0, 2), size: "sm", footnote: undefined },
	decorators: [
		(Story) => (
			<div className="w-62">
				<Story />
			</div>
		),
	],
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("term")).toHaveLength(2);
	},
};
