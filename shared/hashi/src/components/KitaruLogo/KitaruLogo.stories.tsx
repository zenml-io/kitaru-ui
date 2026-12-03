import type { Meta, StoryObj } from "@storybook/react-vite";

import { KitaruLogo } from "./KitaruLogo";

const meta: Meta<typeof KitaruLogo> = {
	title: "Components/KitaruLogo",
	component: KitaruLogo,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1679-20",
		},
		layout: "centered",
	},
};

export default meta;
type Story = StoryObj<typeof KitaruLogo>;

export const Default: Story = {};

export const WordmarkOnly: Story = { args: { mark: false } };

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Default (intrinsic 1107 × 249)
				</span>
				<KitaruLogo className="h-8 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">h-6 — compact nav</span>
				<KitaruLogo className="h-6 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					h-10 — splash / auth
				</span>
				<KitaruLogo className="h-10 w-auto" />
			</div>
		</div>
	),
};

// Like ZenmlLogo, the entire mark inherits currentColor.
export const ColorInheritance: Story = {
	render: () => (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					Inherits foreground (default)
				</span>
				<KitaruLogo className="h-8 w-auto" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">text-primary</span>
				<KitaruLogo className="h-8 w-auto text-primary" />
			</div>
			<div className="flex flex-col gap-1">
				<span className="text-xs text-muted-foreground">
					text-muted-foreground
				</span>
				<KitaruLogo className="h-8 w-auto text-muted-foreground" />
			</div>
		</div>
	),
};

// Typical placement on an auth/splash card surface.
export const OnSplashCard: Story = {
	render: () => (
		<div className="flex h-40 w-96 flex-col items-center justify-center gap-4 rounded-lg border border-border bg-card">
			<KitaruLogo className="h-8 w-auto" />
			<p className="text-sm text-muted-foreground">Sign in to your workspace</p>
		</div>
	),
};
