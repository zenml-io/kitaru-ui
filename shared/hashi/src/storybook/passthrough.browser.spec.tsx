import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { AskToggle } from "@zenml/hashi/components/AskToggle";
import { Field } from "@zenml/hashi/components/Field";
import { FormPanel } from "@zenml/hashi/components/FormPanel";
import { FormSection } from "@zenml/hashi/components/FormSection";
import { InlineCode } from "@zenml/hashi/components/InlineCode";
import { Keycap, Keys } from "@zenml/hashi/components/Keycap";
import { PanelHeader } from "@zenml/hashi/components/PanelHeader";
import { Property, PropertyList } from "@zenml/hashi/components/PropertyList";
import { Spinner } from "@zenml/hashi/components/Spinner";
import { StatusPill } from "@zenml/hashi/components/StatusPill";
import { TabsBar } from "@zenml/hashi/components/TabsBar";
import { SegmentedChoice } from "@zenml/hashi/primitives/segmented-choice";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(component: ReactNode) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(component));
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
});

const marks = { "data-testid": "mark", "data-kz": "x" } as const;

// The mark must land on the component's outermost element, not a child
function expectMarkedRoot() {
	const root = container!.firstElementChild;
	expect(root).not.toBeNull();
	expect(root!.getAttribute("data-testid")).toBe("mark");
	expect(root!.getAttribute("data-kz")).toBe("x");
}

const cases: [string, () => ReactNode][] = [
	[
		"AskToggle",
		() => <AskToggle {...marks} hue="sage" open={false} onToggle={() => {}} />,
	],
	["Keycap", () => <Keycap {...marks}>K</Keycap>],
	["Keys", () => <Keys {...marks} keys={["⌘", "K"]} />],
	["Spinner", () => <Spinner {...marks} />],
	[
		"StatusPill chat",
		() => <StatusPill {...marks} label="Done" tone="neutral" />,
	],
	[
		"StatusPill execution",
		() => (
			<StatusPill {...marks} variant="execution" status="running" label="Run" />
		),
	],
	[
		"StatusPill stage",
		() => <StatusPill {...marks} variant="stage" tone="success" label="Live" />,
	],
	[
		"StatusPill dot",
		() => <StatusPill {...marks} variant="dot" tone="active" label="Active" />,
	],
	["InlineCode", () => <InlineCode {...marks}>grep</InlineCode>],
	[
		"TabsBar page",
		() => <TabsBar {...marks} tabs={[{ value: "a", label: "A" }]} />,
	],
	[
		"TabsBar panel",
		() => (
			<TabsBar {...marks} surface="panel" tabs={[{ value: "a", label: "A" }]} />
		),
	],
	[
		"PropertyList",
		() => (
			<PropertyList {...marks}>
				<Property label="Name" value="Acme" />
			</PropertyList>
		),
	],
	["Property", () => <Property {...marks} label="Name" value="Acme" />],
	[
		"Property button",
		() => <Property {...marks} as="button" label="Name" value="Acme" />,
	],
	["PanelHeader", () => <PanelHeader {...marks} variant="panel" title="Ask" />],
	[
		"PanelHeader wrapped",
		() => <PanelHeader {...marks} variant="step" title="Step" />,
	],
	[
		"SegmentedChoice",
		() => (
			<SegmentedChoice
				{...marks}
				aria-label="Verdict"
				options={[{ value: "a", label: "A" }]}
				value="a"
				onValueChange={() => {}}
			/>
		),
	],
	[
		"Field",
		() => (
			<Field {...marks} label="Name">
				{(id) => <input id={id} />}
			</Field>
		),
	],
	[
		"FormPanel",
		() => (
			<FormPanel
				{...marks}
				title="New"
				closeLabel="Close"
				onClose={() => {}}
				onSubmit={() => {}}
				footer={null}
			>
				body
			</FormPanel>
		),
	],
	[
		"FormSection",
		() => (
			<FormSection {...marks} title="General">
				body
			</FormSection>
		),
	],
];

describe("attribute passthrough", () => {
	it.each(cases)("%s carries data-* on its root", (_name, build) => {
		render(build());
		expectMarkedRoot();
	});
});
