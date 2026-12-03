import type { Meta, StoryObj } from "@storybook/react-vite";

import { KitaruMarkIcon } from "./KitaruMarkIcon";

const meta: Meta<typeof KitaruMarkIcon> = {
	title: "Components/KitaruMarkIcon",
	component: KitaruMarkIcon,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=241-13",
		},
		layout: "centered",
	},
};

export default meta;
type Story = StoryObj<typeof KitaruMarkIcon>;

export const Default: Story = {};

// Canonical size is size-7 (28px) as used inside BrandMarkTile.
export const Sizes: Story = {
	render: () => (
		<div className="flex items-end gap-6">
			<div className="flex flex-col items-center gap-2">
				<KitaruMarkIcon className="size-4" />
				<span className="text-xs text-muted-foreground">size-4</span>
			</div>
			<div className="flex flex-col items-center gap-2">
				<KitaruMarkIcon className="size-7" />
				<span className="text-xs text-muted-foreground">
					size-7 (tile canonical)
				</span>
			</div>
			<div className="flex flex-col items-center gap-2">
				<KitaruMarkIcon className="size-10" />
				<span className="text-xs text-muted-foreground">size-10</span>
			</div>
			<div className="flex flex-col items-center gap-2">
				<KitaruMarkIcon className="size-16" />
				<span className="text-xs text-muted-foreground">size-16</span>
			</div>
		</div>
	),
};

// Color is driven by the parent via currentColor, same as ZenmlMarkIcon.
export const ColorInheritance: Story = {
	render: () => (
		<div className="flex items-center gap-4">
			<div className="flex size-16 items-center justify-center rounded-full border border-border bg-background">
				<KitaruMarkIcon className="size-8 text-foreground" />
			</div>
			<div className="flex size-16 items-center justify-center rounded-full bg-primary">
				<KitaruMarkIcon className="size-8 text-primary-foreground" />
			</div>
			<div className="flex size-16 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-950">
				<KitaruMarkIcon className="size-8 text-orange-700 dark:text-orange-300" />
			</div>
		</div>
	),
};

// Approximates the live BrandMarkTile context (circular tile, brand tokens).
export const InTileContext: Story = {
	name: "In tile context (approximated)",
	render: () => (
		<div className="flex items-center gap-2">
			<div
				data-app-mark="kitaru"
				className="flex size-12 items-center justify-center bg-(--brand-mark-bg) text-(--brand-mark-fg)"
			>
				<KitaruMarkIcon className="size-7" />
			</div>
			<span className="text-xs text-muted-foreground">
				Driven by <code>--brand-mark-bg</code> / <code>--brand-mark-fg</code>{" "}
				tokens set by <code>data-app-mark="kitaru"</code>
			</span>
		</div>
	),
};
