import { Fragment } from "react";

import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { useCodeTokens, type CodeToken } from "@zenml/hashi/lib/code-highlight";
import { useScrollCue } from "@zenml/hashi/hooks/use-scroll-cue";
import { cn } from "@zenml/hashi/lib/utils";

export interface HighlightedCodeProps {
	code: string;
	/** One of `codeLanguages`; any other value renders plain text */
	language?: string;
	/** Wraps long lines instead of scrolling, for JSON and text */
	wrap?: boolean;
	/** `snippet` sits in a rounded cream box, like a panel's "Get config in Python" */
	variant?: "bare" | "snippet";
	/** Names a copy button in the top-right corner */
	copyLabel?: string;
	/** What the copy button copies, when it isn't the code shown */
	copyText?: string;
	className?: string;
}

/** One line's tokens, coloured with the `--code-*` tokens */
export function CodeTokens({ tokens }: { tokens: CodeToken[] }) {
	return tokens.map((token, index) =>
		token.color || token.italic || token.bold ? (
			<span
				key={index}
				style={token.color ? { color: token.color } : undefined}
				className={cn(token.italic && "italic", token.bold && "font-semibold")}
			>
				{token.content}
			</span>
		) : (
			<Fragment key={index}>{token.content}</Fragment>
		)
	);
}

/**
 * A highlighted block with no frame of its own. Shows the plain text until the
 * language loads; a scrolling block fades its right edge while there's more.
 */
export function HighlightedCode({
	code,
	language,
	wrap,
	variant = "bare",
	copyLabel,
	copyText,
	className,
}: HighlightedCodeProps) {
	const lines = useCodeTokens(code, language);
	const { ref: cueRef, more } = useScrollCue<HTMLPreElement>();
	const snippet = variant === "snippet";
	const block = (
		<pre
			ref={cueRef}
			// Focusable so the keyboard can scroll a long block
			tabIndex={0}
			data-slot="highlighted-code"
			className={cn(
				"text-foreground m-0 font-mono font-medium",
				snippet
					? "bg-background text-value rounded-lg px-3.5 py-3 leading-5"
					: "p-4 text-xs leading-relaxed",
				copyLabel && "pr-10",
				// break-words keeps an ID whole on the next line, and splits only one longer than the line
				wrap
					? "break-words whitespace-pre-wrap"
					: "overflow-x-auto whitespace-pre",
				!wrap && more && "mask-r-from-[calc(100%-2rem)]",
				className
			)}
		>
			<code>
				{lines
					? lines.map((line, index) => (
							<Fragment key={index}>
								{index > 0 && "\n"}
								<CodeTokens tokens={line} />
							</Fragment>
						))
					: code}
			</code>
		</pre>
	);
	if (!copyLabel) return block;
	return (
		<div className="relative min-w-0">
			{block}
			<div
				className={cn(
					"absolute top-2 right-2 rounded-md",
					snippet && "bg-background"
				)}
			>
				<CopyButton
					text={copyText ?? code}
					label={copyLabel}
					copiedLabel="Copied"
					size="icon-xs"
				/>
			</div>
		</div>
	);
}
