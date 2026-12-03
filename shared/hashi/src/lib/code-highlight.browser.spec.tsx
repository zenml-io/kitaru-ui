import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { useCodeTokens } from "./code-highlight";

const { loadLanguage, codeToTokens, python } = vi.hoisted(() => ({
	loadLanguage: vi.fn().mockResolvedValue(undefined),
	codeToTokens: vi
		.fn()
		.mockReturnValue({ tokens: [[{ content: "highlighted" }]] }),
	python: vi.fn(),
}));
vi.mock("shiki/core", () => ({
	createHighlighterCore: vi
		.fn()
		.mockResolvedValue({ loadLanguage, codeToTokens }),
}));
vi.mock("shiki/engine/javascript", () => ({
	createJavaScriptRegexEngine: vi.fn(),
}));
vi.mock("shiki/langs/json.mjs", () => ({ default: [] }));
vi.mock("shiki/langs/python.mjs", () => {
	python();
	return { default: [] };
});

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

function Preview({ code }: { code: string }) {
	const tokens = useCodeTokens(code, "json");
	return <pre>{tokens ? tokens[0][0].content : code}</pre>;
}

it("skips oversized inputs and loads only the requested grammar once", async () => {
	const container = document.createElement("div");
	const root = createRoot(container);
	const render = async (code: string) => {
		await act(async () => root.render(<Preview code={code} />));
	};
	try {
		await render("x".repeat(50_001));
		await render("x\n".repeat(1_000));
		expect(loadLanguage).not.toHaveBeenCalled();
		expect(codeToTokens).not.toHaveBeenCalled();
		act(() => root.render(<Preview code="{}" />));
		await act(async () => {
			await vi.waitFor(() => expect(codeToTokens).toHaveBeenCalled());
		});
		expect(container.textContent).toBe("highlighted");
		expect(python).not.toHaveBeenCalled();
		await render('{"a":1}');
		expect(loadLanguage).toHaveBeenCalledTimes(1);
	} finally {
		await act(async () => root.unmount());
	}
});
