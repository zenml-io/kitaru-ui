import type { Meta, StoryObj } from "@storybook/react-vite";

import { ZenmlLabsLogo } from "./ZenmlLabsLogo";

const meta: Meta<typeof ZenmlLabsLogo> = {
	title: "Components/ZenmlLabsLogo",
	component: ZenmlLabsLogo,
	parameters: {
		layout: "centered",
	},
};

export default meta;
type Story = StoryObj<typeof ZenmlLabsLogo>;

export const Default: Story = {};

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Default (249 × 40 intrinsic)
				</span>
				<ZenmlLabsLogo />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Constrained width — h-6
				</span>
				<ZenmlLabsLogo className="h-6 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Constrained width — h-7 (app headers)
				</span>
				<ZenmlLabsLogo className="h-7 w-auto" />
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
				<ZenmlLabsLogo className="h-8 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">text-primary</span>
				<ZenmlLabsLogo className="h-8 w-auto text-primary" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					text-muted-foreground
				</span>
				<ZenmlLabsLogo className="h-8 w-auto text-muted-foreground" />
			</div>
		</div>
	),
};

// Typical splash / login placement: centered on a card surface.
export const OnSplashCard: Story = {
	render: () => (
		<div className="flex h-40 w-80 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card">
			<ZenmlLabsLogo className="h-8 w-auto" />
			<p className="text-sm text-muted-foreground">Sign in to continue</p>
		</div>
	),
};
