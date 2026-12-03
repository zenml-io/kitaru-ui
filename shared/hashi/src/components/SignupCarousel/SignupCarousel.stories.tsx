import type { Meta, StoryObj } from "@storybook/react-vite";

import { SIGNUP_SLIDES } from "../../lib/signup-copy";
import { SignupCarousel } from "./SignupCarousel";

// ─── Meta ─────────────────────────────────────────────────────────────────────

/**
 * The copy carousel that sits inside SignupShowcase: one slide visible at a
 * time (icon tile, title, body), with dot navigation underneath. `autoAdvance`
 * runs a timer whose fill animates across the active dot; hovering or focusing
 * the carousel pauses it, and `autoAdvance={false}` (reduced motion) turns it
 * off. `slides` come from `lib/signup-copy`, keyed by brand.
 */
const meta: Meta<typeof SignupCarousel> = {
	title: "Components/SignupCarousel",
	component: SignupCarousel,
	parameters: { layout: "centered" },
	args: {
		slides: SIGNUP_SLIDES.kitaru,
		autoAdvance: true,
		intervalMs: 5000,
	},
	argTypes: {
		slides: { control: false },
	},
	decorators: [
		(Story) => (
			<div className="w-[560px] py-6">
				<Story />
			</div>
		),
	],
};

export default meta;
type Story = StoryObj<typeof SignupCarousel>;

// ─── Default (Kitaru copy, auto-advancing) ────────────────────────────────────

export const Default: Story = {};

// ─── ZenML copy ───────────────────────────────────────────────────────────────

export const Zenml: Story = {
	name: "ZenML slides",
	args: { slides: SIGNUP_SLIDES.zenml },
};

// ─── Static (reduced motion) ──────────────────────────────────────────────────
// Callers pass `autoAdvance={false}` under prefers-reduced-motion; the dots
// still switch slides on click.

export const Static: Story = {
	args: { autoAdvance: false },
};
