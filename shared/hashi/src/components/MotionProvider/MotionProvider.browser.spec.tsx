import * as React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MotionConfigContext } from "motion/react";
import { afterEach, describe, expect, it } from "vitest";

import {
	prefersReducedMotion,
	reducedMotionAttribute,
	useMotionPreference,
} from "@zenml/hashi/hooks/use-motion-preference";

import { MotionProvider } from "./MotionProvider";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(component: React.ReactNode) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(component));
}

function Probe() {
	const { reduced } = useMotionPreference();
	const { reducedMotion } = React.useContext(MotionConfigContext);
	return <span data-testid="probe">{`${reduced} ${reducedMotion}`}</span>;
}

const probe = () =>
	document.querySelector("[data-testid='probe']")?.textContent;

// A MutationObserver callback runs as a microtask after the attribute changes
const toggle = async (on: boolean) =>
	act(async () => {
		document.documentElement.toggleAttribute(reducedMotionAttribute, on);
		await Promise.resolve();
	});

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	document.documentElement.removeAttribute(reducedMotionAttribute);
});

describe("MotionProvider", () => {
	it("allows motion when neither the OS nor the page asks to reduce it", () => {
		render(
			<MotionProvider>
				<Probe />
			</MotionProvider>
		);
		expect(probe()).toBe("false never");
		expect(prefersReducedMotion()).toBe(false);
	});

	it("follows the page toggle both ways while mounted", async () => {
		render(
			<MotionProvider>
				<Probe />
			</MotionProvider>
		);
		await toggle(true);
		expect(probe()).toBe("true always");
		expect(prefersReducedMotion()).toBe(true);
		await toggle(false);
		expect(probe()).toBe("false never");
	});

	it("reports motion as allowed on the server, so hydration matches", () => {
		document.documentElement.setAttribute(reducedMotionAttribute, "");
		expect(
			renderToString(
				<MotionProvider>
					<Probe />
				</MotionProvider>
			)
		).toContain("false never");
	});
});
