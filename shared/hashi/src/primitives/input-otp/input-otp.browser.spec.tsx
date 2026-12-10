import { act, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { InputOTP } from "./input-otp";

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

function Harness({
	initial = "",
	invalid = false,
	onComplete,
}: {
	initial?: string;
	invalid?: boolean;
	onComplete?: (code: string) => void;
}) {
	const [value, setValue] = useState(initial);
	return (
		<InputOTP
			aria-label="Verification code"
			name="code"
			value={value}
			invalid={invalid}
			onChange={setValue}
			onComplete={onComplete}
		/>
	);
}

it("accepts six digits, ignores non-digits, and fires onComplete on the sixth digit", async () => {
	const onComplete = vi.fn();
	render(<Harness onComplete={onComplete} />);
	const input = page.getByRole("textbox", { name: "Verification code" });

	await act(async () => {
		await userEvent.click(input);
		await userEvent.keyboard("4a8-2917");
	});

	await expect.element(input).toHaveValue("482917");
	expect(onComplete).toHaveBeenCalledTimes(1);
	expect(onComplete).toHaveBeenCalledWith("482917");
});

it("replaces an invalid full code when the user types a new digit", async () => {
	const onComplete = vi.fn();
	render(<Harness initial="482917" invalid onComplete={onComplete} />);
	const input = page.getByRole("textbox", { name: "Verification code" });

	await act(async () => {
		await userEvent.click(input);
	});
	// Active slot keeps a visible keyboard focus cue even in the invalid state
	const slots = [
		...container!.querySelectorAll("[data-slot='input-otp-slot']"),
	];
	expect(slots[5]?.getAttribute("data-active")).toBe("true");
	await act(async () => {
		await userEvent.keyboard("{ArrowLeft}");
	});
	expect(slots[4]?.getAttribute("data-active")).toBe("true");

	await act(async () => {
		await userEvent.keyboard("9");
	});

	await expect.element(input).toHaveValue("9");
	expect(onComplete).not.toHaveBeenCalled();
});

it("merges a partial paste at the selection and replaces on full-code paste", async () => {
	const onComplete = vi.fn();
	render(<Harness initial="12" onComplete={onComplete} />);
	const input = page.getByRole("textbox", { name: "Verification code" });

	await act(async () => {
		await userEvent.click(input);
		const dt = new DataTransfer();
		dt.setData("text/plain", "34-56");
		input.element().dispatchEvent(
			new ClipboardEvent("paste", {
				clipboardData: dt,
				bubbles: true,
				cancelable: true,
			})
		);
	});

	await expect.element(input).toHaveValue("123456");
	expect(onComplete).toHaveBeenCalledWith("123456");
});

it("replaces an invalid full code when a software keyboard inserts text without keydown", async () => {
	const onComplete = vi.fn();
	render(<Harness initial="482917" invalid onComplete={onComplete} />);
	const input = page.getByRole("textbox", { name: "Verification code" });

	await act(async () => {
		const el = input.element() as HTMLInputElement;
		el.focus();
		const setter = Object.getOwnPropertyDescriptor(
			HTMLInputElement.prototype,
			"value"
		)!.set!;
		setter.call(el, "4829179");
		el.dispatchEvent(new Event("input", { bubbles: true }));
	});

	await expect.element(input).toHaveValue("9");
	expect(onComplete).not.toHaveBeenCalled();
});

it("fires onComplete when pasting the same full code again after an error", async () => {
	const onComplete = vi.fn();
	render(<Harness initial="482917" invalid onComplete={onComplete} />);
	const input = page.getByRole("textbox", { name: "Verification code" });

	await act(async () => {
		await userEvent.click(input);
		const dt = new DataTransfer();
		dt.setData("text/plain", "482917");
		input.element().dispatchEvent(
			new ClipboardEvent("paste", {
				clipboardData: dt,
				bubbles: true,
				cancelable: true,
			})
		);
	});

	await expect.element(input).toHaveValue("482917");
	expect(onComplete).toHaveBeenCalledTimes(1);
	expect(onComplete).toHaveBeenCalledWith("482917");
});
