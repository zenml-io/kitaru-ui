import type { Meta, StoryObj } from "@storybook/react-vite";
import { GitMerge } from "lucide-react";
import { useState } from "react";
import { expect } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { Spinner } from "./Spinner";

const meta = {
	title: "Components/Spinner",
	component: Spinner,
	args: { size: 14 },
	argTypes: { size: { control: "number" } },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
	render: () => (
		<div className="flex items-center gap-6">
			{[12, 14, 16].map((size) => (
				<div key={size} className="flex items-center gap-2">
					<Spinner size={size} />
					<span className="text-label text-muted-foreground">{size} px</span>
				</div>
			))}
		</div>
	),
};

function MergeExample() {
	const [pending, setPending] = useState(false);
	return (
		<div className="flex items-center gap-3">
			<Button
				type="button"
				aria-busy={pending}
				disabled={pending}
				onClick={() => setPending(true)}
			>
				{pending ? (
					<Spinner className="size-3.5" />
				) : (
					<GitMerge aria-hidden className="size-3.5" />
				)}
				Merge
			</Button>
			<Button variant="ghost" onClick={() => setPending(false)}>
				Reset example
			</Button>
		</div>
	);
}

export const InButton: Story = {
	render: () => <MergeExample />,
	play: async ({ canvas, userEvent }) => {
		const button = canvas.getByRole("button", { name: "Merge" });
		await expect(button).toHaveAttribute("aria-busy", "false");
		await expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
		await userEvent.click(button);
		await expect(button).toHaveAttribute("aria-busy", "true");
		await expect(button).toBeDisabled();
		await expect(button).toHaveAccessibleName("Merge");
		await expect(button.querySelectorAll("svg")).toHaveLength(1);
		const spinner = button.querySelector('[data-slot="spinner"]');
		await expect(spinner).toHaveAttribute("aria-hidden", "true");
		await expect(spinner).toHaveStyle({ width: "14px", height: "14px" });
		await userEvent.click(
			canvas.getByRole("button", { name: "Reset example" })
		);
		await expect(button).toHaveAttribute("aria-busy", "false");
		await expect(button).toBeEnabled();
		await expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
		await expect(button.querySelectorAll("svg")).toHaveLength(1);
	},
};

export const Inline: Story = {
	render: () => (
		<div className="flex items-center gap-3 px-2 py-2.5" aria-busy="true">
			<Spinner size={12} className="text-primary" />
			<span className="w-11 shrink-0 text-body text-muted-foreground tabular-nums">
				02:00
			</span>
			<span className="text-body text-foreground">Checking for drift now</span>
		</div>
	),
};

// The brief names no crop dimensions; keep the source row at its intrinsic width.
export const KaizenInline: Story = {
	...Inline,
	decorators: [
		(Story) => (
			<div data-crop="spinner-inline">
				<Story />
			</div>
		),
	],
};

export const Reduced: Story = {
	play: async ({ canvasElement }) => {
		const root = document.documentElement;
		root.dataset.reducedMotion = "";
		try {
			const spinner = canvasElement.querySelector('[data-slot="spinner"]');
			await expect(spinner).not.toBeNull();
			await expect(getComputedStyle(spinner!).animationName).toBe("none");
		} finally {
			delete root.dataset.reducedMotion;
		}
	},
};
