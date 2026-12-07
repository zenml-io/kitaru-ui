import { useState } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

import {
	ChoiceItem,
	ChoiceList,
	ChoiceOtherItem,
} from "../ChoiceList/ChoiceList";
import {
	DecisionCard,
	DecisionCardFooter,
	DecisionCardHead,
	DecisionCardHeader,
	DecisionCardStatus,
} from "./DecisionCard";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function mount(node: React.ReactNode) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() => root!.render(node));
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
	container = undefined;
});

function Single() {
	const [picked, setPicked] = useState<number | null>(null);
	const [other, setOther] = useState("");
	return (
		<DecisionCard>
			<DecisionCardHeader kind="question">Needs you</DecisionCardHeader>
			<DecisionCardHead id="q">Replay the cohort?</DecisionCardHead>
			<ChoiceList
				aria-labelledby="q"
				other={
					<ChoiceOtherItem
						index={3}
						label="Other answer"
						placeholder="Other…"
						value={other}
						onValueChange={setOther}
					/>
				}
			>
				<ChoiceItem
					index={1}
					label="Yes, replay it"
					checked={picked === 1}
					onClick={() => setPicked(1)}
				/>
				<ChoiceItem
					index={2}
					label="Not yet"
					checked={picked === 2}
					onClick={() => setPicked(2)}
				/>
			</ChoiceList>
			<DecisionCardFooter>footer</DecisionCardFooter>
		</DecisionCard>
	);
}

it("picks one option at a time in a radio group named by the question", async () => {
	mount(<Single />);
	await expect
		.element(page.getByRole("radiogroup", { name: "Replay the cohort?" }))
		.toBeVisible();
	await page.getByRole("radio", { name: /Yes, replay it/ }).click();
	await expect
		.element(page.getByRole("radio", { name: /Yes, replay it/ }))
		.toHaveAttribute("aria-checked", "true");
	await page.getByRole("radio", { name: /Not yet/ }).click();
	await expect
		.element(page.getByRole("radio", { name: /Yes, replay it/ }))
		.toHaveAttribute("aria-checked", "false");
});

it("the Other row is a text field that is reachable by its label", async () => {
	mount(<Single />);
	const field = page.getByRole("textbox", { name: "Other answer" });
	await field.click();
	await userEvent.keyboard("Wait for Leo");
	await expect.element(field).toHaveValue("Wait for Leo");
});

it("multiple mode makes the options checkboxes", async () => {
	mount(
		<ChoiceList mode="multiple" aria-label="Which models?">
			<ChoiceItem index={1} label="luna" checked />
			<ChoiceItem index={2} label="opus" />
		</ChoiceList>
	);
	await expect
		.element(page.getByRole("group", { name: "Which models?" }))
		.toBeVisible();
	await expect
		.element(page.getByRole("checkbox", { name: "luna" }))
		.toHaveAttribute("aria-checked", "true");
	expect(page.getByRole("checkbox").all()).toHaveLength(2);
});

it("a disabled option cannot be chosen", async () => {
	mount(
		<ChoiceList aria-label="Pick">
			<ChoiceItem index={1} label="luna" disabled />
		</ChoiceList>
	);
	await expect
		.element(page.getByRole("radio", { name: "luna" }))
		.toBeDisabled();
});

it("a single list is one tab stop, and the arrows move and choose", async () => {
	mount(<Single />);
	const yes = page.getByRole("radio", { name: /Yes, replay it/ });
	const notYet = page.getByRole("radio", { name: /Not yet/ });
	await expect.element(yes).toHaveAttribute("tabindex", "0");
	await expect.element(notYet).toHaveAttribute("tabindex", "-1");

	await yes.click();
	await userEvent.keyboard("{ArrowDown}");
	await expect.element(notYet).toHaveAttribute("aria-checked", "true");
	await expect.element(notYet).toHaveFocus();
	await expect.element(notYet).toHaveAttribute("tabindex", "0");
	await expect.element(yes).toHaveAttribute("tabindex", "-1");

	// The Other field is not a radio: the arrows wrap past it.
	await userEvent.keyboard("{ArrowRight}");
	await expect.element(yes).toHaveAttribute("aria-checked", "true");
	await userEvent.keyboard("{ArrowUp}");
	await expect.element(notYet).toHaveAttribute("aria-checked", "true");
	await userEvent.keyboard("{ArrowLeft}");
	await expect.element(yes).toHaveFocus();
});

it("a list that turns from single to multiple makes every checkbox tabbable", async () => {
	const list = (mode: "single" | "multiple") => (
		<ChoiceList mode={mode} aria-label="Pick">
			<ChoiceItem index={1} label="First" />
			<ChoiceItem index={2} label="Second" />
			<ChoiceItem index={3} label="Third" />
		</ChoiceList>
	);
	mount(list("single"));
	const tabIndexes = () =>
		[...container!.querySelectorAll("[data-slot=choice-item]")].map(
			(item) => (item as HTMLElement).tabIndex
		);
	expect(tabIndexes()).toEqual([0, -1, -1]);
	act(() => root!.render(list("multiple")));
	expect(tabIndexes()).toEqual([0, 0, 0]);
});

it("the arrows skip a disabled option", async () => {
	function List() {
		const [picked, setPicked] = useState("luna");
		return (
			<ChoiceList aria-label="Pick">
				{["luna", "opus", "haiku"].map((name, i) => (
					<ChoiceItem
						key={name}
						index={i + 1}
						label={name}
						disabled={name === "opus"}
						checked={picked === name}
						onClick={() => setPicked(name)}
					/>
				))}
			</ChoiceList>
		);
	}
	mount(<List />);
	await page.getByRole("radio", { name: "luna" }).click();
	await userEvent.keyboard("{ArrowDown}");
	await expect
		.element(page.getByRole("radio", { name: "haiku" }))
		.toHaveAttribute("aria-checked", "true");
});

it("with nothing to pick there is no group, only the field", async () => {
	mount(
		<ChoiceList
			aria-label="Pick"
			other={
				<ChoiceOtherItem
					index={1}
					label="Answer"
					placeholder="Your answer…"
					value=""
					onValueChange={() => {}}
				/>
			}
		/>
	);
	await expect
		.element(page.getByRole("textbox", { name: "Answer" }))
		.toBeVisible();
	await expect.element(page.getByRole("radiogroup")).not.toBeInTheDocument();
});

it("settled cards carry their tone", async () => {
	mount(
		<DecisionCard tone="success" data-testid="card">
			<DecisionCardHead>Done?</DecisionCardHead>
			<DecisionCardFooter tone="success">
				<DecisionCardStatus tone="success">Approved</DecisionCardStatus>
			</DecisionCardFooter>
		</DecisionCard>
	);
	await expect
		.element(page.getByTestId("card"))
		.toHaveAttribute("data-tone", "success");
	await expect.element(page.getByText("Approved")).toBeVisible();
});
