import React, { useEffect } from "react";
import type { Decorator, Preview } from "@storybook/react-vite";

import { TooltipProvider } from "../src/primitives/tooltip/tooltip";

// The raw stylesheet, not the "@zenml/hashi/globals.css" consumer entry:
// the consumer entry excludes *.stories.tsx from the Tailwind scan, while
// stories here need their layout utilities compiled.
import "../src/styles/globals.css";

/**
 * Hashi ships three brands in globals.css: ZenML at `:root`, Kitaru at
 * `[data-app="kitaru"]` and Kaizen at `[data-app="kaizen"]`. Dark mode uses
 * the `.dark` class. Both are applied to <html> so every token and the `body`
 * base styles respond.
 */

const withBrandAndMode: Decorator = (Story, context) => {
	const brand = context.globals.brand as string;
	const mode = context.globals.mode as string;

	useEffect(() => {
		const root = document.documentElement;
		if (brand === "zenml") {
			root.removeAttribute("data-app");
		} else {
			root.setAttribute("data-app", brand);
		}
		root.classList.toggle("dark", mode === "dark");
	}, [brand, mode]);

	return <Story />;
};

// Both consuming apps mount a single TooltipProvider at the root; mirror that
// here so stories never need their own.
const withTooltipProvider: Decorator = (Story) => (
	<TooltipProvider>
		<Story />
	</TooltipProvider>
);

// axe reads computed colors, so a check that lands mid-transition measures a
// half-blended color and fails a story whose settled colors pass. Storybook
// runs project afterEach hooks before the a11y addon's, so this lets finite
// transitions and animations finish first. Looping ones never finish and are
// skipped. The test runner pauses animations once play ends, and a closing
// Base UI popup keeps data-ending-style until its exit finishes, so paused
// finite animations are run to their end and the wait repeats until no exit is
// left. The deadline keeps a stuck one from hanging the run.
const nextFrames = () =>
	new Promise((resolve) =>
		requestAnimationFrame(() => requestAnimationFrame(resolve))
	);

const unfinished = () =>
	document
		.getAnimations()
		.filter(
			(animation) =>
				(animation.playState === "running" ||
					animation.playState === "paused") &&
				Number.isFinite(animation.effect?.getComputedTiming().endTime)
		);

async function settleAnimations() {
	const deadline = Date.now() + 3000;
	await nextFrames();
	while (
		Date.now() < deadline &&
		(unfinished().length > 0 || document.querySelector("[data-ending-style]"))
	) {
		const finite = unfinished();
		for (const animation of finite)
			if (animation.playState === "paused") animation.finish();
		await Promise.race([
			Promise.all(
				finite.map((animation) => animation.finished.catch(() => {}))
			),
			new Promise((resolve) =>
				setTimeout(resolve, Math.max(0, deadline - Date.now()))
			),
		]);
		await nextFrames();
	}
}

const preview: Preview = {
	globalTypes: {
		brand: {
			description:
				"Brand cascade (ZenML at :root, Kitaru and Kaizen via [data-app])",
			toolbar: {
				title: "Brand",
				icon: "paintbrush",
				items: [
					{ value: "zenml", title: "ZenML" },
					{ value: "kitaru", title: "Kitaru" },
					{ value: "kaizen", title: "Kaizen" },
				],
				dynamicTitle: true,
			},
		},
		mode: {
			description: "Color mode",
			toolbar: {
				title: "Mode",
				icon: "circlehollow",
				items: [
					{ value: "light", title: "Light", icon: "sun" },
					{ value: "dark", title: "Dark", icon: "moon" },
				],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: {
		brand: "kaizen",
		mode: "light",
	},
	decorators: [withBrandAndMode, withTooltipProvider],
	afterEach: settleAnimations,
	parameters: {
		layout: "centered",
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
		backgrounds: { disable: true },
	},
	tags: ["autodocs"],
};

export default preview;
