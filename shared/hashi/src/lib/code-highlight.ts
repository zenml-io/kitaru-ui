import { useEffect, useState } from "react";
import type { HighlighterCore, ThemeRegistration } from "shiki/core";

/** Languages the highlighter loads; anything else renders as plain text */
export const codeLanguages = [
	"json",
	"html",
	"python",
	"sql",
	"bash",
	"yaml",
	"csv",
	"javascript",
	"dockerfile",
] as const;

export type CodeLanguage = (typeof codeLanguages)[number];

export type CodeToken = {
	content: string;
	/** A `--code-*` token, or none for the surrounding text colour */
	color?: string;
	italic?: boolean;
	bold?: boolean;
};

const foreground = "var(--foreground)";

// Colours are Hashi's code tokens, so one theme follows light and dark
const theme: ThemeRegistration = {
	name: "hashi",
	type: "light",
	colors: { "editor.background": "#00000000", "editor.foreground": foreground },
	settings: [
		{
			scope: [
				"comment",
				"punctuation.definition.comment",
				"punctuation",
				"keyword.operator",
			],
			settings: { foreground: "var(--code-muted)" },
		},
		{
			scope: [
				"keyword",
				"storage.type",
				"storage.modifier",
				"keyword.control.import",
				"keyword.control.from",
				"meta.decorator",
				"punctuation.decorator",
				"entity.name.tag",
			],
			settings: { foreground: "var(--code-keyword)" },
		},
		{
			scope: ["constant", "constant.numeric", "constant.language"],
			settings: { foreground: "var(--code-constant)" },
		},
		{
			scope: ["string", "string.quoted"],
			settings: { foreground: "var(--code-string)" },
		},
		{
			scope: [
				"entity.name.function",
				"support.function",
				"meta.function-call.generic",
			],
			settings: { foreground: "var(--code-function)" },
		},
		{
			scope: [
				"entity.name.type",
				"entity.name.class",
				"support.type",
				"support.class",
			],
			settings: { foreground: "var(--code-type)" },
		},
		{
			scope: ["meta.function.decorator", "entity.name.function.decorator"],
			settings: { foreground: "var(--code-keyword)" },
		},
		{
			scope: ["markup.bold", "markup.heading"],
			settings: { fontStyle: "bold" },
		},
		{ scope: ["markup.italic"], settings: { fontStyle: "italic" } },
	],
};

let highlighter: Promise<HighlighterCore> | null = null;

// One highlighter for the app, loaded the first time a block asks for colour
function getHighlighter() {
	highlighter ??= Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
	]).then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }]) =>
		createHighlighterCore({
			themes: [theme],
			langs: [],
			engine: createJavaScriptRegexEngine(),
		})
	);
	return highlighter;
}

const languageLoaders = {
	json: () => import("shiki/langs/json.mjs"),
	html: () => import("shiki/langs/html.mjs"),
	python: () => import("shiki/langs/python.mjs"),
	sql: () => import("shiki/langs/sql.mjs"),
	bash: () => import("shiki/langs/bash.mjs"),
	yaml: () => import("shiki/langs/yaml.mjs"),
	csv: () => import("shiki/langs/csv.mjs"),
	javascript: () => import("shiki/langs/javascript.mjs"),
	dockerfile: () => import("shiki/langs/dockerfile.mjs"),
};
const languagePromises = new Map<CodeLanguage, Promise<HighlighterCore>>();

function getLanguageHighlighter(language: CodeLanguage) {
	let promise = languagePromises.get(language);
	if (!promise) {
		promise = Promise.all([getHighlighter(), languageLoaders[language]()]).then(
			async ([loaded, grammar]) => {
				await loaded.loadLanguage(grammar.default);
				return loaded;
			}
		);
		languagePromises.set(language, promise);
	}
	return promise;
}

// Bound synchronous tokenization and React token rendering; larger blocks stay plain.
const maxHighlightCharacters = 50_000;
const maxHighlightLines = 1_000;

export const isCodeLanguage = (language?: string): language is CodeLanguage =>
	!!language && (codeLanguages as readonly string[]).includes(language);

/**
 * The code's tokens line by line, or null while the highlighter loads or when
 * the language isn't one it knows, so callers draw plain lines meanwhile
 */
export function useCodeTokens(
	code: string,
	language?: string
): CodeToken[][] | null {
	const highlight =
		isCodeLanguage(language) &&
		code.length <= maxHighlightCharacters &&
		code.split("\n", maxHighlightLines + 1).length <= maxHighlightLines;
	const key = highlight ? `${language}\n${code}` : null;
	const [result, setResult] = useState<{
		key: string;
		lines: CodeToken[][];
	} | null>(null);
	useEffect(() => {
		if (!key || !isCodeLanguage(language)) return;
		let cancelled = false;
		getLanguageHighlighter(language)
			.then((loaded) => {
				if (cancelled) return;
				const { tokens } = loaded.codeToTokens(code, {
					lang: language,
					theme: "hashi",
				});
				setResult({
					key,
					lines: tokens.map((line) =>
						line.map((token) => ({
							content: token.content,
							color:
								token.color && token.color !== foreground
									? token.color
									: undefined,
							italic: !!((token.fontStyle ?? 0) & 1),
							bold: !!((token.fontStyle ?? 0) & 2),
						}))
					),
				});
			})
			.catch((error: unknown) => {
				console.error("[code-highlight]", language, error);
			});
		return () => {
			cancelled = true;
		};
	}, [code, language, key]);
	return result && result.key === key ? result.lines : null;
}
