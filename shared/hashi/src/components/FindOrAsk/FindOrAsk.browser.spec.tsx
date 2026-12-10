import { act, useEffect, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import {
	FindOrAsk,
	useFindOrAskState,
	type FindOrAskGroup,
	type FindOrAskProps,
} from "./FindOrAsk";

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

const tabs = [
	{ id: "all", label: "All" },
	{ id: "runs", label: "Runs" },
];

function makeGroups(onSelect: () => void = vi.fn()): FindOrAskGroup[] {
	return [
		{
			heading: "Pipelines",
			items: [{ id: "p1", label: "churn_training", onSelect }],
		},
	];
}

function Palette(props: Partial<FindOrAskProps> & { initialQuery?: string }) {
	const [open, setOpen] = useState(true);
	const [query, setQuery] = useState(props.initialQuery ?? "");
	const [tab, setTab] = useState("all");
	return (
		<>
			<output data-testid="state">{`${open}|${tab}`}</output>
			<FindOrAsk
				groups={makeGroups()}
				tabs={tabs}
				{...props}
				open={open}
				onOpenChange={(next) => {
					setOpen(next);
					props.onOpenChange?.(next);
				}}
				query={query}
				onQueryChange={setQuery}
				tab={tab}
				onTabChange={setTab}
			/>
		</>
	);
}

const field = () => page.getByRole("combobox");
const state = () => page.getByTestId("state");
async function focusField() {
	await expect.element(field()).toBeVisible();
	act(() => (field().element() as HTMLInputElement).focus());
}

it("runs the first row on Enter and closes", async () => {
	const onSelect = vi.fn();
	render(<Palette groups={makeGroups(onSelect)} />);
	await expect.element(page.getByRole("option")).toBeVisible();
	await focusField();
	await userEvent.keyboard("{Enter}");
	expect(onSelect).toHaveBeenCalledOnce();
	await expect.element(state()).toHaveTextContent("false|all");
});

it("changes tab with the arrow keys only while the query is empty", async () => {
	render(<Palette />);
	await focusField();
	await userEvent.keyboard("{ArrowRight}");
	await expect.element(state()).toHaveTextContent("true|runs");
	await userEvent.keyboard("a{ArrowLeft}");
	await expect.element(state()).toHaveTextContent("true|runs");
});

it("does not ask on Enter while a search with no rows yet is loading", async () => {
	const onAsk = vi.fn();
	let finish = () => {};
	function Searching() {
		const [status, setStatus] = useState<"loading" | undefined>("loading");
		finish = () => setStatus(undefined);
		return (
			<Palette
				groups={[]}
				initialQuery="churn"
				ask={{ label: "churn", icon: null, onSelect: onAsk }}
				status={status}
			/>
		);
	}
	render(<Searching />);
	await focusField();
	await userEvent.keyboard("{Enter}");
	expect(onAsk).not.toHaveBeenCalled();
	await expect.element(state()).toHaveTextContent("true|all");

	// Nothing matched: Ask is the row left, and Enter takes it
	act(() => finish());
	await expect
		.element(page.getByRole("option"))
		.toHaveAttribute("aria-selected", "true");
	await userEvent.keyboard("{Enter}");
	expect(onAsk).toHaveBeenCalledOnce();
});

it("still asks while loading with ⌘↵", async () => {
	const onAsk = vi.fn();
	render(
		<Palette
			groups={[]}
			initialQuery="churn"
			ask={{ label: "churn", icon: null, onSelect: onAsk }}
			status="loading"
		/>
	);
	await focusField();
	await userEvent.keyboard("{Control>}{Enter}{/Control}");
	expect(onAsk).toHaveBeenCalledOnce();
});

it("still asks a question on Enter while loading", async () => {
	const onAsk = vi.fn();
	render(
		<Palette
			groups={[]}
			initialQuery="why churn?"
			ask={{
				label: "why churn?",
				icon: null,
				placement: "first",
				onSelect: onAsk,
			}}
			status="loading"
		/>
	);
	await focusField();
	await userEvent.keyboard("{Enter}");
	expect(onAsk).toHaveBeenCalledOnce();
});

it("keeps the field focused when a tab is clicked, so Enter opens the row", async () => {
	const onSelect = vi.fn();
	render(<Palette groups={makeGroups(onSelect)} />);
	await focusField();
	// Dispatched by hand: without the app's stylesheet the dialog's backdrop covers the tabs
	const runs = page.getByRole("button", { name: "Runs" }).element();
	const press = new MouseEvent("mousedown", {
		bubbles: true,
		cancelable: true,
	});
	act(() => {
		runs.dispatchEvent(press);
		(runs as HTMLElement).click();
	});
	// A cancelled mousedown is what stops the browser from moving focus to the button
	expect(press.defaultPrevented).toBe(true);
	await expect.element(state()).toHaveTextContent("true|runs");
	await expect.element(field()).toHaveFocus();
	await userEvent.keyboard("{Enter}");
	expect(onSelect).toHaveBeenCalledOnce();
});

it("leaves the scope on Backspace only while the query is empty", async () => {
	const onLeaveScope = vi.fn();
	render(
		<Palette
			initialQuery="c"
			scope={{ label: "ml-platform" }}
			onLeaveScope={onLeaveScope}
		/>
	);
	await focusField();
	await userEvent.keyboard("{Backspace}");
	expect(onLeaveScope).not.toHaveBeenCalled();
	await expect.element(field()).toHaveValue("");
	await userEvent.keyboard("{Backspace}");
	expect(onLeaveScope).toHaveBeenCalledOnce();
});

it("runs Ask on Enter when nothing else is listed", async () => {
	const onAsk = vi.fn();
	render(
		<Palette
			groups={[]}
			ask={{ label: "churn", icon: <span />, onSelect: onAsk }}
		/>
	);
	await expect.element(page.getByRole("option")).toBeVisible();
	await focusField();
	await userEvent.keyboard("{Enter}");
	expect(onAsk).toHaveBeenCalledOnce();
	await expect.element(state()).toHaveTextContent("false|all");
});

function LateResults({ onRow, onAsk }: { onRow(): void; onAsk(): void }) {
	const [groups, setGroups] = useState<FindOrAskGroup[]>([]);
	useEffect(() => {
		const timeout = setTimeout(() => setGroups(makeGroups(onRow)), 50);
		return () => clearTimeout(timeout);
	}, [onRow]);
	return (
		<Palette
			initialQuery="churn"
			groups={groups}
			ask={{ label: "churn", icon: null, onSelect: onAsk }}
		/>
	);
}

it("opens a match that arrives after Ask was the only row", async () => {
	const onRow = vi.fn();
	const onAsk = vi.fn();
	render(<LateResults onRow={onRow} onAsk={onAsk} />);
	await expect
		.element(page.getByRole("option", { name: "churn_training" }))
		.toHaveAttribute("aria-selected", "true");
	await userEvent.keyboard("{Enter}");
	expect(onRow).toHaveBeenCalledOnce();
	expect(onAsk).not.toHaveBeenCalled();
});

it("shows the loading line instead of the empty message", async () => {
	render(<Palette groups={[]} status="loading" />);
	await expect.element(page.getByRole("status")).toHaveTextContent("Loading…");
	expect(document.body.textContent).not.toContain("No results found");
});

function StatefulPalette() {
	const s = useFindOrAskState();
	return (
		<>
			<output data-testid="state">{`${s.open}|${s.tab}|${s.query}`}</output>
			<FindOrAsk
				open={s.open}
				onOpenChange={s.setOpen}
				query={s.query}
				onQueryChange={s.setQuery}
				groups={makeGroups()}
				tabs={tabs}
				tab={s.tab}
				onTabChange={s.setTab}
			/>
		</>
	);
}

function pressModK() {
	const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
	const init = { key: "k", metaKey: isMac, ctrlKey: !isMac, bubbles: true };
	act(() => {
		document.dispatchEvent(new KeyboardEvent("keydown", init));
	});
}

it("toggles with the shortcut, and closing resets query and tab", async () => {
	render(<StatefulPalette />);
	await expect.element(state()).toHaveTextContent("false|all|");
	pressModK();
	await expect.element(state()).toHaveTextContent("true|all|");
	await focusField();
	await userEvent.keyboard("{ArrowRight}");
	await userEvent.keyboard("churn");
	await expect.element(state()).toHaveTextContent("true|runs|churn");
	pressModK();
	await expect.element(state()).toHaveTextContent("false|all|");
});
