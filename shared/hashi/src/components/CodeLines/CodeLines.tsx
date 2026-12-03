import type { ReactNode } from "react";
import { Download } from "lucide-react";

import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { CodeTokens } from "@zenml/hashi/components/HighlightedCode";
import { useScrollCue } from "@zenml/hashi/hooks/use-scroll-cue";
import { useCodeTokens } from "@zenml/hashi/lib/code-highlight";
import { cn } from "@zenml/hashi/lib/utils";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

export interface CodeLinesProps {
	lines: string[];
	/** Number of the first line. */
	first?: number;
	/** Number of the line to tint as the failure. */
	errorLine?: number;
	/** Shown at the end of the error line. */
	errorNote?: ReactNode;
	/** File path shown above the block. */
	path?: string;
	/** Extra classes for a line's code; keeps the viewer free of source rules. */
	lineClassName?: (line: string, index: number) => string | undefined;
	/** One of `codeLanguages` colours the lines; plain until it loads */
	language?: string;
	/** Fills its container on the cream background, with no border or radius, for a panel's code tab */
	flush?: boolean;
	/** Names a copy button in the top-right corner that copies every line */
	copyLabel?: string;
	/** A download button beside it, saving the lines as this file name */
	downloadName?: string;
	className?: string;
}

/** A read-only source excerpt with line numbers and a tinted error line. */
export function CodeLines({
	lines,
	first = 1,
	errorLine,
	errorNote,
	path,
	lineClassName,
	language,
	flush,
	copyLabel,
	downloadName,
	className,
}: CodeLinesProps) {
	const text = lines.join("\n");
	const actions = [copyLabel, downloadName].filter(Boolean).length;
	const tokens = useCodeTokens(text, language);
	// Long lines scroll; the right edge fades while there's more
	const { ref: cueRef, more } = useScrollCue<HTMLPreElement>();
	return (
		<div
			data-code-lines=""
			className={cn("flex flex-col gap-2.5", flush && "min-h-full", className)}
		>
			{path && (
				<span className="font-mono text-value text-tertiary-foreground">
					{path}
				</span>
			)}
			<div className={cn("relative min-w-0", flush && "flex flex-1 flex-col")}>
				{/* Focusable so the keyboard can scroll long lines. */}
				<pre
					data-slot="code-lines"
					tabIndex={0}
					ref={cueRef}
					className={cn(
						"text-value text-foreground overflow-x-auto py-2.5 font-mono font-medium [font-variant-ligatures:none]",
						flush
							? "bg-background flex-1 py-3"
							: "border-border bg-secondary rounded-lg border",
						more && "mask-r-from-[calc(100%-2rem)]"
					)}
				>
					{lines.map((line, index) => {
						const number = first + index;
						const error = number === errorLine;
						return (
							<div
								key={number}
								className={cn(
									"flex w-max min-w-full px-3 py-0.5",
									error &&
										"bg-destructive-muted text-destructive-text shadow-[inset_2px_0_0_var(--destructive)]"
								)}
							>
								{error && <span className="sr-only">Error on this line</span>}
								<span
									className={cn(
										"w-7 shrink-0 select-none",
										error ? "text-destructive-text" : "text-faint-foreground"
									)}
								>
									{number}
								</span>
								<code
									className={cn(
										"whitespace-pre",
										actions === 1 && "pr-8",
										actions === 2 && "pr-16",
										lineClassName?.(line, index)
									)}
								>
									{tokens?.[index] ? (
										<CodeTokens tokens={tokens[index]} />
									) : (
										line
									)}
								</code>
								{error && errorNote && (
									<span className="ml-auto pl-4 whitespace-pre text-destructive-text">
										{errorNote}
									</span>
								)}
							</div>
						);
					})}
				</pre>
				{actions > 0 && (
					// The lines scroll under the actions, so they mask them and each line ends with room to clear them
					<div
						className={cn(
							"absolute top-1.5 right-1.5 flex gap-0.5 rounded-md",
							flush ? "bg-background" : "bg-secondary"
						)}
					>
						{copyLabel && (
							<CopyButton
								text={text}
								label={copyLabel}
								copiedLabel="Copied"
								size="icon-xs"
							/>
						)}
						{downloadName && (
							<IconButton
								variant="ghost"
								size="icon-xs"
								label="Download"
								icon={<Download aria-hidden className="size-3.5" />}
								onClick={() => downloadText(text, downloadName)}
							/>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

/** Saves text as a file through a temporary link */
function downloadText(text: string, fileName: string) {
	const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
}
