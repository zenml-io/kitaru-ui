import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CodeText } from "./InlineCode";

describe("CodeText", () => {
	it.each([
		{
			name: "no backticks",
			text: "The agent escalated the request.",
			chips: [],
		},
		{
			name: "one code span",
			text: "The agent called `issue_refund` when it should have escalated.",
			chips: ["issue_refund"],
		},
		{
			name: "two code spans",
			text: "The agent called `issue_refund` after `policy_lookup` failed.",
			chips: ["issue_refund", "policy_lookup"],
		},
		{
			name: "an unmatched opening backtick",
			text: "The agent called `issue_refund",
			chips: ["issue_refund"],
		},
		{
			name: "an unmatched trailing backtick",
			text: "The agent escalated.`",
			chips: [""],
		},
	])("renders $name like the prototype", ({ text, chips }) => {
		const html = renderToStaticMarkup(createElement(CodeText, { text }));
		expect(
			Array.from(
				html.matchAll(/<code\b[^>]*>(.*?)<\/code>/g),
				([, code]) => code
			)
		).toEqual(chips);
		// Removing only the code elements leaves every prose character intact;
		// an unexpected wrapper would remain and fail this assertion.
		expect(html.replace(/<\/?code\b[^>]*>/g, "")).toBe(
			text.replaceAll("`", "")
		);
	});
});
