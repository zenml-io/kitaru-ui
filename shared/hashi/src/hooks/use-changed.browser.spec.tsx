import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";

import { useChanged } from "./use-changed";

function Probe({ value }: { value: unknown }) {
	return <output>{String(useChanged(value))}</output>;
}

it("is false on mount and latches true once the value differs, even when it returns", () => {
	const host = document.createElement("div");
	document.body.append(host);
	const root = createRoot(host);
	const render = (value: unknown) =>
		act(() => root.render(<Probe value={value} />));

	render("a");
	expect(host.textContent).toBe("false");
	render("a");
	expect(host.textContent).toBe("false");
	render("b");
	expect(host.textContent).toBe("true");
	render("a");
	expect(host.textContent).toBe("true");

	act(() => root.unmount());
	host.remove();
});
