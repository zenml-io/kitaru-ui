import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeft } from "lucide-react";
import { expect } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { DetailNotFound } from "./DetailNotFound";

const meta = {
	title: "Components/Detail/DetailNotFound",
	component: DetailNotFound,
	args: {
		resource: "pipeline",
		back: (
			<Button size="sm" variant="outline" render={<a href="#pipelines" />}>
				<ArrowLeft aria-hidden />
				All pipelines
			</Button>
		),
	},
} satisfies Meta<typeof DetailNotFound>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByRole("alert")).toHaveTextContent(
			"Pipeline not found"
		);
		await expect(
			canvas.getByRole("link", { name: "All pipelines" })
		).toHaveAttribute("href", "#pipelines");
	},
};

export const Run: Story = {
	args: {
		resource: "run",
		back: (
			<Button size="sm" variant="outline" render={<a href="#runs" />}>
				<ArrowLeft aria-hidden />
				All runs
			</Button>
		),
	},
};

/** A plain text link as the way back */
export const TextLink: Story = {
	args: {
		resource: "stack",
		back: (
			<a href="#stacks" className="text-body text-primary underline">
				Back to stacks
			</a>
		),
	},
};
