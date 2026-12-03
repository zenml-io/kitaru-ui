import { Fragment } from "react";

import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { CodeTokens } from "@zenml/hashi/components/HighlightedCode";
import { useCodeTokens } from "@zenml/hashi/lib/code-highlight";
import { cn } from "@zenml/hashi/lib/utils";

export interface CodeBlockProps {
	/** The command or snippet. Preserve newlines (whitespace-pre-wrap). */
	code: string;
	/** "dark" terminal chip (bg-foreground, text-background) or bordered "card" box. Default "dark". */
	variant?: "dark" | "card";
	/** Hover-revealed copy control copying `code`. Default true. */
	copyable?: boolean;
	/** Natural-language prompt rendering (Inter instead of mono) for coding-agent prompts. */
	prose?: boolean;
	/** One of `codeLanguages` colours the code; plain until it loads */
	language?: string;
	className?: string;
}

/**
 * A single CLI command or agent prompt, rendered either as a dark terminal
 * chip or a bordered card box. Newlines in `code` are preserved. A
 * hover-revealed `CopyButton` copies the full text; on the dark variant it
 * inherits `text-background` from the container so it stays legible against
 * the dark fill.
 */
export function CodeBlock({
	code,
	variant = "dark",
	copyable = true,
	prose = false,
	language,
	className,
}: CodeBlockProps) {
	const isDark = variant === "dark";
	const tokens = useCodeTokens(code, prose ? undefined : language);

	return (
		<div
			className={cn(
				"group/codeblock flex min-w-0 items-center gap-1.5 rounded-md px-2.5 py-2",
				isDark
					? // The dark chip takes the tooltip's inverted code colours
						"bg-foreground text-background [--code-constant:var(--tooltip-code-keyword)] [--code-function:var(--tooltip-code-keyword)] [--code-keyword:var(--tooltip-code-keyword)] [--code-muted:var(--tooltip-code-muted)] [--code-string:var(--tooltip-code-string)] [--code-type:var(--tooltip-code-string)]"
					: "border-border bg-card text-foreground border",
				className
			)}
		>
			<div
				className={cn(
					// min-w-0 and overflow-wrap let a long unbroken token (an API key) wrap inside the box
					"min-w-0 grow leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap",
					prose ? "font-sans text-xs" : "text-2xs font-mono font-medium"
				)}
			>
				{tokens
					? tokens.map((line, index) => (
							<Fragment key={index}>
								{index > 0 && "\n"}
								<CodeTokens tokens={line} />
							</Fragment>
						))
					: code}
			</div>
			{copyable ? (
				<CopyButton
					text={code}
					label="Copy code"
					variant="ghost"
					size="icon-xs"
					className="shrink-0 opacity-0 transition-opacity group-focus-within/codeblock:opacity-100 group-hover/codeblock:opacity-100"
				/>
			) : null}
		</div>
	);
}
