import type { Meta, StoryObj } from "@storybook/react-vite";

import { ZenmlLogo } from "./ZenmlLogo";

const meta: Meta<typeof ZenmlLogo> = {
	title: "Components/ZenmlLogo",
	component: ZenmlLogo,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1679-34",
		},
		layout: "centered",
	},
};

export default meta;
type Story = StoryObj<typeof ZenmlLogo>;

export const Default: Story = {};

export const WordmarkOnly: Story = { args: { mark: false } };

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Default (190 × 40 intrinsic)
				</span>
				<ZenmlLogo />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Constrained width — h-6
				</span>
				<ZenmlLogo className="h-6 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Constrained width — h-10
				</span>
				<ZenmlLogo className="h-10 w-auto" />
			</div>
		</div>
	),
};

// The logo uses `fill="currentColor"` throughout, so it inherits the text
// color and adapts to any surface without code changes.
export const ColorInheritance: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Inherits foreground (default)
				</span>
				<ZenmlLogo className="h-8 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">text-primary</span>
				<ZenmlLogo className="h-8 w-auto text-primary" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					text-muted-foreground
				</span>
				<ZenmlLogo className="h-8 w-auto text-muted-foreground" />
			</div>
		</div>
	),
};

// Typical splash / login placement: centered on a card surface.
export const OnSplashCard: Story = {
	render: () => (
		<div className="flex h-40 w-80 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card">
			<ZenmlLogo className="h-8 w-auto" />
			<p className="text-sm text-muted-foreground">Sign in to continue</p>
		</div>
	),
};
