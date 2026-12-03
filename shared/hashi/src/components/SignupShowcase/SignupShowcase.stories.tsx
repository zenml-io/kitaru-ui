import type * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { SIGNUP_SLIDES } from "../../lib/signup-copy";
import { SignupCarousel } from "../SignupCarousel/SignupCarousel";
import { SignupShowcase } from "./SignupShowcase";

// ─── Meta ─────────────────────────────────────────────────────────────────────

/**
 * The left pane of the signup screens: a brand-tinted panel with two
 * radial-gradient blobs under a dots shader, and the copy carousel centered on
 * top. `brand` picks the palette (`kitaru` or `zenml`, from
 * `lib/backdrop-palettes`), `theme` picks light or dark — the shader cannot
 * read the page's dark class, so callers pass it explicitly. `animate={false}`
 * freezes the shader for reduced motion. Under headless Chromium the WebGL
 * canvas may render blank — that is expected; the stories verify it mounts and
 * stays accessible.
 */
const meta: Meta<typeof SignupShowcase> = {
	title: "Components/SignupShowcase",
	component: SignupShowcase,
	args: {
		brand: "kitaru",
		theme: "light",
		// Frozen under test: an animating shader on CI's software WebGL starves the story past its timeout
		animate: import.meta.env.MODE !== "test",
	},
	argTypes: {
		brand: {
			control: "inline-radio",
			options: ["kitaru", "zenml"],
		},
		theme: {
			control: "inline-radio",
			options: ["light", "dark"],
		},
		children: { control: false },
	},
};

export default meta;
type Story = StoryObj<typeof SignupShowcase>;

// Each story wraps itself in the brand attribute and mode class its palette
// belongs to, so the carousel's token-driven text and dots match the shader
// regardless of the toolbar selection.
function Frame({
	brand,
	theme,
	children,
}: {
	brand: "kitaru" | "zenml";
	theme: "light" | "dark";
	children: React.ReactNode;
}) {
	return (
		<div
			data-app={brand === "kitaru" ? "kitaru" : undefined}
			className={
				theme === "dark"
					? "dark h-[480px] w-[720px] bg-background p-5 text-foreground"
					: "h-[480px] w-[720px] bg-background p-5 text-foreground"
			}
		>
			{children}
		</div>
	);
}

function showcase(brand: "kitaru" | "zenml", theme: "light" | "dark"): Story {
	return {
		args: { brand, theme },
		render: (args) => (
			<Frame brand={brand} theme={theme}>
				<SignupShowcase {...args}>
					<SignupCarousel slides={SIGNUP_SLIDES[brand]} autoAdvance={false} />
				</SignupShowcase>
			</Frame>
		),
	};
}

// ─── Brand × theme matrix ─────────────────────────────────────────────────────

export const KitaruLight: Story = {
	name: "Kitaru / light",
	...showcase("kitaru", "light"),
};
export const KitaruDark: Story = {
	name: "Kitaru / dark",
	...showcase("kitaru", "dark"),
};
export const ZenmlLight: Story = {
	name: "ZenML / light",
	...showcase("zenml", "light"),
};
export const ZenmlDark: Story = {
	name: "ZenML / dark",
	...showcase("zenml", "dark"),
};

// ─── Static (reduced motion) ──────────────────────────────────────────────────
// Callers drive `animate` from prefers-reduced-motion at the page level.

export const Static: Story = {
	args: { brand: "zenml", theme: "light", animate: false },
	render: (args) => (
		<Frame brand="zenml" theme="light">
			<SignupShowcase {...args}>
				<SignupCarousel slides={SIGNUP_SLIDES.zenml} autoAdvance={false} />
			</SignupShowcase>
		</Frame>
	),
};
