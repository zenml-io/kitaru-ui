import { useState } from "react";
import { ChevronDownIcon, FileIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { DiffCount } from "../DiffCount/DiffCount";

export type DiffRow = {
	kind: "context" | "add" | "del" | "hunk";
	/** The new file's line number; a removed line keeps the old one */
	number: number | null;
	text: string;
};

const hunkHead = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/**
 * Rows of a unified diff, numbered from its hunk heads. Each head's line counts say where its hunk ends, so a
 * removed "-- comment" or an added "++x" inside it stays a row; file headers and "No newline" markers between
 * hunks are dropped.
 */
export function parseDiff(diff: string): DiffRow[] {
	const rows: DiffRow[] = [];
	let before = 1;
	let after = 1;
	let oldLeft = 0;
	let newLeft = 0;
	for (const line of diff.split("\n")) {
		const head = hunkHead.exec(line);
		if (head) {
			before = Number(head[1]);
			after = Number(head[3]);
			oldLeft = Number(head[2] ?? 1);
			newLeft = Number(head[4] ?? 1);
			rows.push({ kind: "hunk", number: null, text: line });
			continue;
		}
		// A line the counts have no room for ends the hunk, so a malformed one can't swallow the next file's headers
		const kind = line.startsWith("+")
			? newLeft > 0 && "add"
			: line.startsWith("-")
				? oldLeft > 0 && "del"
				: line.startsWith("\\")
					? null
					: oldLeft > 0 && newLeft > 0 && "context";
		if (kind === null) continue;
		if (!kind) {
			oldLeft = 0;
			newLeft = 0;
			continue;
		}
		if (kind === "add") {
			rows.push({ kind, number: after++, text: line.slice(1) });
			newLeft -= 1;
		} else if (kind === "del") {
			rows.push({ kind, number: before++, text: line.slice(1) });
			oldLeft -= 1;
		} else {
			rows.push({ kind, number: after++, text: line.slice(1) });
			before += 1;
			oldLeft -= 1;
			newLeft -= 1;
		}
	}
	return rows;
}

const tones = {
	context: { row: "", mark: "text-faint-foreground" },
	add: { row: "bg-diff-add", mark: "text-success-text" },
	del: { row: "bg-diff-del", mark: "text-destructive-text" },
} as const;

const signs = { context: "", add: "+", del: "−" } as const;
const spoken = { context: "", add: "Added: ", del: "Removed: " } as const;

export interface DiffViewProps {
	diff: string;
	/** `framed`: a bordered block inside a viewer (Paper 07 C1). `bleed`: edge to edge under a file head (07 B2) */
	variant?: "framed" | "bleed";
	/** Names the diff for screen readers, e.g. the file path */
	label: string;
	className?: string;
}

/** A unified diff, one line per row, with line numbers and tinted added and removed lines. Long lines scroll, never wrap. */
export function DiffView({
	diff,
	variant = "framed",
	label,
	className,
}: DiffViewProps) {
	const rows = parseDiff(diff);
	// The first hunk's head only restates the numbers the rows already show
	const firstHunk = rows.findIndex((row) => row.kind === "hunk");
	return (
		<div
			role="figure"
			aria-label={label}
			tabIndex={0}
			data-slot="diff-view"
			data-variant={variant}
			className={cn(
				"focus-visible:outline-ring overflow-x-auto font-mono [font-variant-ligatures:none] focus-visible:outline-2 focus-visible:-outline-offset-2",
				variant === "framed" ? "border-border rounded-lg border py-2" : "pb-2",
				className
			)}
		>
			{rows.map((row, index) => {
				if (row.kind === "hunk")
					return index === firstHunk ? null : (
						<div
							key={index}
							className="w-max min-w-full bg-secondary py-0.5 pl-12 text-label leading-5 whitespace-pre text-faint-foreground"
						>
							{row.text}
						</div>
					);
				const tone = tones[row.kind];
				return (
					<div
						key={index}
						className={cn(
							"text-label flex w-max min-w-full leading-5",
							tone.row
						)}
					>
						<span
							aria-hidden
							className={cn(
								"w-10 shrink-0 pr-2 text-right select-none",
								tone.mark
							)}
						>
							{row.number}
						</span>
						<span
							aria-hidden
							className={cn("w-3.5 shrink-0 select-none", tone.mark)}
						>
							{signs[row.kind]}
						</span>
						<code className="pr-4 whitespace-pre text-foreground">
							{spoken[row.kind] && (
								<span className="sr-only">{spoken[row.kind]}</span>
							)}
							{row.text}
						</code>
					</div>
				);
			})}
		</div>
	);
}

export interface DiffFileProps {
	path: string;
	diff: string;
	added: number;
	removed: number;
	defaultOpen?: boolean;
	className?: string;
}

/** One changed file in the outputs panel's Changes tab: a 40px head with the path and its counts, the diff under it. */
export function DiffFile({
	path,
	diff,
	added,
	removed,
	defaultOpen = true,
	className,
}: DiffFileProps) {
	const [open, setOpen] = useState(defaultOpen);
	return (
		<section
			data-slot="diff-file"
			className={cn("border-border border-b", className)}
		>
			<h3>
				<button
					type="button"
					aria-expanded={open}
					onClick={() => setOpen(!open)}
					className="flex h-10 w-full cursor-pointer items-center gap-2 px-4 text-left transition-colors duration-(--motion-feedback) hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
				>
					<ChevronDownIcon
						aria-hidden
						className={cn(
							"text-muted-foreground size-3.5 shrink-0 transition-transform duration-(--motion-feedback)",
							!open && "-rotate-90"
						)}
					/>
					<FileIcon
						aria-hidden
						className="size-4 shrink-0 text-tertiary-foreground"
					/>
					<span className="min-w-0 grow truncate font-mono text-body text-foreground">
						{path}
					</span>
					<DiffCount added={added} removed={removed} />
				</button>
			</h3>
			{open && <DiffView diff={diff} label={path} variant="bleed" />}
		</section>
	);
}
