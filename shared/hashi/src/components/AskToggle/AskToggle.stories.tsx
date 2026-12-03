import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import type { OrbHue } from "@zenml/hashi/components/Orb";

import { AskToggle } from "./AskToggle";

const hues: OrbHue[] = ["sage", "cyan", "teal", "dusk", "peach"];

const meta: Meta<typeof AskToggle> = {
	title: "Components/AskToggle",
	component: AskToggle,
	parameters: { layout: "padded" },
	args: { hue: "sage", open: false, onToggle: fn() },
	argTypes: { hue: { control: "select", options: hues } },
};

export default meta;
type Story = StoryObj<typeof AskToggle>;

export const Default: Story = {};

export const Open: Story = { args: { open: true } };

export const Toggle: Story = {
	render: function ToggleExample(args) {
		const [open, setOpen] = useState(args.open);
		return (
			<section className="w-64">
				<div className="flex items-center justify-between gap-2">
					<h2 className="text-title text-foreground">Ask a bot</h2>
					<AskToggle
						{...args}
						open={open}
						onToggle={() => {
							setOpen((value) => !value);
							args.onToggle();
						}}
					/>
				</div>
				{open && (
					<p className="mt-3 text-body text-secondary-foreground">
						What would you like to know about your bots?
					</p>
				)}
			</section>
		);
	},
	play: async ({ canvas, userEvent, args }) => {
		const button = canvas.getByRole("button", { name: "Show Ask" });
		await expect(button).toHaveAccessibleName("Show Ask");
		await userEvent.click(button);
		await expect(button).toHaveAccessibleName("Hide Ask");
		await expect(args.onToggle).toHaveBeenCalledTimes(1);
		await userEvent.click(button);
		await expect(button).toHaveAccessibleName("Show Ask");
	},
};

export const Hues: Story = {
	render: (args) => (
		<div className="flex items-center gap-3">
			{hues.map((hue) => (
				<AskToggle key={hue} {...args} hue={hue} />
			))}
		</div>
	),
};

export const CustomLabels: Story = {
	args: { showLabel: "Ask about this run", hideLabel: "Close run assistant" },
};

export const KaizenDefault: Story = {
	render: (args) => (
		<span data-crop="ask-toggle">
			<AskToggle {...args} />
		</span>
	),
};
