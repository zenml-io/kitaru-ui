import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { BadgeList } from "./BadgeList";

const names = [
	"answer-grade",
	"relevance",
	"tone-check",
	"latency-budget",
	"citation-audit",
];

const meta = {
	title: "Components/BadgeList",
	component: BadgeList,
	parameters: { layout: "padded" },
	args: { items: names.map((label) => ({ key: label, label })) },
	decorators: [
		(Story) => (
			<div className="w-64 text-label">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof BadgeList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const more = await within(canvasElement).findByText(/^\+\d$/, {
			ignore: "[aria-hidden] *",
		});
		await userEvent.hover(more);
		await waitFor(() =>
			expect(within(document.body).getByText(/citation-audit$/)).toBeVisible()
		);
	},
};

export const AllFit: Story = {
	args: { items: names.slice(0, 2).map((label) => ({ key: label, label })) },
};

export const TintedByKind: Story = {
	args: {
		items: [
			{ key: "gpu", label: "2 GPU", variant: "default" },
			{ key: "cpu", label: "16 vCPU", variant: "info" },
			{ key: "memory", label: "64 GiB", variant: "teal" },
			{ key: "disk", label: "200 GiB disk" },
		],
	},
};
