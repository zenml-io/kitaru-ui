import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown, ChevronUp, Mail, Trash2 } from "lucide-react";

import { Button } from "./button";

const meta: Meta<typeof Button> = {
	title: "Primitives/Button",
	component: Button,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=46-2",
		},
	},
	args: {
		children: "Button",
		variant: "default",
		size: "default",
		disabled: false,
	},
	argTypes: {
		variant: {
			control: "select",
			options: [
				"default",
				"destructive",
				"outline",
				"outline-destructive",
				"secondary",
				"ghost",
				"link",
			],
		},
		size: {
			control: "select",
			options: [
				"xs",
				"sm",
				"default",
				"lg",
				"icon-xs",
				"icon-sm",
				"icon",
				"icon-lg",
			],
		},
	},
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {};

export const Variants: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-3">
			<Button>Default</Button>
			<Button variant="secondary">Secondary</Button>
			<Button variant="outline">Outline</Button>
			<Button variant="ghost">Ghost</Button>
			<Button variant="destructive">Destructive</Button>
			<Button variant="link">Link</Button>
		</div>
	),
};

export const Sizes: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-3">
			<Button size="xs">Extra small</Button>
			<Button size="sm">Small</Button>
			<Button size="default">Default</Button>
			<Button size="lg">Large</Button>
		</div>
	),
};

export const WithIcon: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-3">
			<Button>
				<Mail /> Email
			</Button>
			<Button variant="destructive">
				<Trash2 /> Delete
			</Button>
			<Button variant="outline" size="icon" aria-label="Send email">
				<Mail />
			</Button>
		</div>
	),
};

export const Disabled: Story = {
	args: {
		disabled: true,
	},
};

/* Kaizen's button set, one instance per button its screens draw, from New
   chat and Run pipeline to the bots panel toggle, step navigation and
   Deactivate. `data-crop` is a story-only capture hook, like data-testid;
   the classNames and glyphs are the Kaizen call sites' own. */
const PlayGlyph = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3">
		<path d="M7 5l12 7-12 7V5z" />
	</svg>
);

const WakeGlyph = () => (
	<svg viewBox="0 0 24 24" aria-hidden className="size-3.5">
		<path
			d="M7 4.5v15l12-7.5-12-7.5z"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
		/>
	</svg>
);

const MoreGlyph = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-3.5">
		<circle cx="5" cy="12" r="1.5" />
		<circle cx="12" cy="12" r="1.5" />
		<circle cx="19" cy="12" r="1.5" />
	</svg>
);

const PanelGlyph = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
		className="size-3.5"
	>
		<rect x="3" y="4" width="18" height="16" rx="2" />
		<path d="M9 4v16" />
	</svg>
);

const WrapGlyph = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden
		className="size-4"
	>
		<path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4M4 18h5M15 16l-2 2 2 2" />
	</svg>
);

export const KaizenMatrix: Story = {
	render: () => (
		<div className="flex flex-wrap items-center gap-4 p-4">
			<Button data-crop="primary-lg">New chat</Button>
			<Button data-crop="primary-lg-disabled" disabled>
				Create Bot
			</Button>
			<Button data-crop="primary-md" size="sm" className="rounded-[7px]">
				<PlayGlyph />
				Run pipeline
			</Button>
			<Button
				data-crop="primary-md-icon"
				size="sm"
				className="rounded-[7px]"
				aria-label="Run pipeline"
			>
				<PlayGlyph />
			</Button>
			<Button data-crop="secondary-lg" variant="outline">
				Edit
			</Button>
			<Button data-crop="secondary-md" variant="outline" size="sm">
				Copy as Markdown
			</Button>
			<Button data-crop="secondary-md-wake" variant="outline" size="sm">
				<WakeGlyph />
				Wake
			</Button>
			<Button
				data-crop="secondary-sm"
				variant="outline"
				size="xs"
				className="font-normal"
			>
				New chat
			</Button>
			<Button
				data-crop="secondary-md-icon"
				variant="outline"
				size="icon-sm"
				className="border-border"
				aria-label="More run actions"
			>
				<MoreGlyph />
			</Button>
			<Button data-crop="quiet-lg" variant="ghost">
				Pause
			</Button>
			<Button
				data-crop="ghost-md-icon"
				variant="ghost"
				size="icon-sm"
				className="text-secondary-foreground"
				aria-label="Hide bots panel"
			>
				<PanelGlyph />
			</Button>
			<Button
				data-crop="ghost-sm-icon"
				variant="ghost"
				size="icon-xs"
				className="text-tertiary-foreground"
				aria-label="Previous step"
			>
				<ChevronUp className="size-4" />
			</Button>
			<Button
				data-crop="ghost-sm-icon-disabled"
				variant="ghost"
				size="icon-xs"
				className="text-tertiary-foreground"
				aria-label="Next step"
				disabled
			>
				<ChevronDown className="size-4" />
			</Button>
			<Button data-crop="danger-lg" variant="outline-destructive">
				Deactivate
			</Button>
		</div>
	),
};

/* A ghost toggle held on through aria-pressed, like the log toolbar's line
   wrap. */
export const Pressed: Story = {
	render: () => (
		<div className="flex items-center gap-2 p-4">
			<Button
				variant="ghost"
				size="icon-sm"
				className="text-keycap"
				aria-label="Wrap lines"
				aria-pressed="true"
			>
				<WrapGlyph />
			</Button>
		</div>
	),
};
