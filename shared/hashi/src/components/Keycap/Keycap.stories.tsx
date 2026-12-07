import type { Meta, StoryObj } from "@storybook/react-vite";

import { CommandIcon, CornerDownLeftIcon } from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";

import { Keycap, Keys } from "./Keycap";

const meta: Meta<typeof Keycap> = {
	title: "Components/Keycap",
	component: Keycap,
	parameters: { layout: "padded" },
	args: { children: "esc", variant: "outline" },
	argTypes: {
		variant: { control: "inline-radio", options: ["outline", "soft"] },
	},
};

export default meta;
type Story = StoryObj<typeof Keycap>;

export const Default: Story = {};

export const Variants: Story = {
	render: () => (
		<div className="flex items-center gap-4">
			<Keycap>esc</Keycap>
			<Keycap variant="soft">⌘K</Keycap>
		</div>
	),
};

export const Combos: Story = {
	render: ({ variant }) => (
		<div className="flex flex-col items-start gap-3">
			<Keys keys={["⌘", "K"]} variant={variant} />
			<Keys keys={["G", "H"]} variant={variant} />
			<Keys keys={["⇧", "⌘", "P"]} variant={variant} />
			<Keys keys={["esc"]} variant={variant} />
		</div>
	),
};

export const KaizenShortcutList: Story = {
	render: () => (
		<ul className="flex w-64 max-w-full flex-col">
			{[
				{ label: "Search", keys: ["⌘", "K"] },
				{ label: "Go home", keys: ["G", "H"] },
				{ label: "Ask a bot", keys: ["⌘", "J"] },
				{ label: "Close panel", keys: ["esc"] },
			].map(({ label, keys }) => (
				<li key={label} className="flex h-9 items-center justify-between gap-4">
					<span className="text-value text-foreground">{label}</span>
					<Keys keys={keys} />
				</li>
			))}
		</ul>
	),
};

/** The find field's ⌘K chip, as the prototype's Keycap--default crop shows it. */
export const KaizenDefault: Story = {
	render: () => (
		<span data-crop="keycap">
			<Keycap variant="soft">⌘K</Keycap>
		</span>
	),
};

/** Icon keys after a button label: one 16 px cap per key, in the button's own color. */
export const OnButton: Story = {
	render: () => (
		<div className="flex items-center gap-3">
			<Button size="sm">
				Send answer
				<Keys
					keys={[<CommandIcon key="cmd" />, <CornerDownLeftIcon key="enter" />]}
					variant="inverse"
					size="sm"
					className="gap-0.5"
				/>
			</Button>
			<Button size="sm" variant="outline">
				Not now
				<Keys
					keys={[<CornerDownLeftIcon key="enter" />]}
					variant="inverse"
					size="sm"
				/>
			</Button>
		</div>
	),
};
