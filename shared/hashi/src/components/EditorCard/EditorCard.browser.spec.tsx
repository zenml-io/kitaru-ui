import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";

import { useRowKeys } from "./EditorCard";

it("keeps each row's key when a row is removed, and gives new rows fresh keys", () => {
	let remove = (_index: number) => {};
	let add = () => {};
	function Rows() {
		const [count, setCount] = useState(3);
		const rows = useRowKeys(count);
		remove = (index) => {
			rows.removed(index);
			setCount((current) => current - 1);
		};
		add = () => setCount((current) => current + 1);
		return <output>{rows.keys.join(",")}</output>;
	}
	const host = document.createElement("div");
	document.body.append(host);
	const root = createRoot(host);

	act(() => root.render(<Rows />));
	expect(host.textContent).toBe("0,1,2");
	act(() => remove(1));
	expect(host.textContent).toBe("0,2");
	act(() => add());
	expect(host.textContent).toBe("0,2,3");

	act(() => root.unmount());
	host.remove();
});
