import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";

import { MemberAvatarStack } from "./MemberAvatarStack";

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

const members = [
	{
		id: "ada",
		name: "Ada Lovelace",
		email: "ada@example.com",
		initials: "AL",
		tintIndex: 0,
	},
	{
		id: "grace",
		name: "Grace Hopper",
		email: "grace@example.com",
		initials: "GH",
		tintIndex: 1,
	},
	{
		id: "katherine",
		name: "Katherine Johnson",
		email: "katherine@example.com",
		initials: "KJ",
		tintIndex: 2,
	},
];

describe("MemberAvatarStack", () => {
	it("gives member and overflow triggers meaningful accessible names", async () => {
		render(<MemberAvatarStack members={members} max={1} />);

		await expect
			.element(page.getByRole("button", { name: "Ada Lovelace", exact: true }))
			.toBeInTheDocument();
		await expect
			.element(
				page.getByRole("button", { name: "2 more members", exact: true })
			)
			.toBeInTheDocument();
		await expect.element(page.getByText("AL")).toBeVisible();
		await expect.element(page.getByText("+2")).toBeVisible();
	});

	it("uses singular overflow wording and preserves the member details tooltip", async () => {
		render(<MemberAvatarStack members={members.slice(0, 2)} max={1} />);

		const memberTrigger = page.getByRole("button", {
			name: "Ada Lovelace",
			exact: true,
		});
		await expect
			.element(page.getByRole("button", { name: "1 more member", exact: true }))
			.toBeInTheDocument();

		await act(async () => userEvent.hover(memberTrigger));
		await expect.element(page.getByText("ada@example.com")).toBeVisible();
	});
});
