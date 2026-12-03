import { useState, type ReactNode } from "react";
import { XIcon } from "lucide-react";

import { Field } from "@zenml/hashi/components/Field";
import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";

/**
 * Stable keys for an editor's rows, so removing one doesn't hand its DOM (caret, focus, a resized textarea)
 * to the row after it. Call `removed` with the index as the row goes.
 */
export function useRowKeys(count: number) {
	const [rows, setRows] = useState(() => ({
		keys: Array.from({ length: count }, (_, index) => index),
		next: count,
	}));
	// Keys only grow or shrink to match the rows being drawn
	let { keys, next } = rows;
	if (keys.length !== count) {
		keys = keys.slice(0, count);
		while (keys.length < count) keys.push(next++);
		setRows({ keys, next });
	}
	return {
		keys,
		removed: (index: number) => {
			setRows((current) => ({
				...current,
				keys: current.keys.filter((_, at) => at !== index),
			}));
		},
	};
}

/** One entry being edited: a skill or an MCP server, framed on the divider line (Paper 05 B2) */
export function EditorCard({ children }: { children: ReactNode }) {
	return (
		<li className="flex flex-col gap-2 rounded-lg border border-divider p-3">
			{children}
		</li>
	);
}

/** A labeled mono input that fills its share of a card row */
export function EditorInput({
	label,
	value,
	onChange,
	placeholder,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
}) {
	return (
		<Field label={label} className="grow basis-0">
			{(id) => (
				<Input
					id={id}
					value={value}
					placeholder={placeholder}
					spellCheck={false}
					autoComplete="off"
					onChange={(event) => onChange(event.target.value)}
					className="font-mono"
				/>
			)}
		</Field>
	);
}

/** A card's first row: its leading input, with remove at the end */
export function EditorHead({
	children,
	removeLabel,
	onRemove,
}: {
	children: ReactNode;
	removeLabel: string;
	onRemove: () => void;
}) {
	return (
		<div className="flex items-end gap-2">
			{children}
			<Button
				type="button"
				variant="ghost"
				size="icon-lg"
				aria-label={removeLabel}
				data-editor-remove=""
				onClick={(event) => {
					// Focus stays in the list: the next card's remove, else the previous one's, else Add
					const card = event.currentTarget.closest("li");
					const sibling =
						card?.nextElementSibling ?? card?.previousElementSibling;
					const target =
						sibling?.querySelector<HTMLElement>("[data-editor-remove]") ??
						card?.parentElement?.parentElement?.querySelector<HTMLElement>(
							"[data-editor-add]"
						);
					onRemove();
					requestAnimationFrame(() => target?.focus());
				}}
				className="rounded-lg text-muted-foreground-text"
			>
				<XIcon aria-hidden />
			</Button>
		</div>
	);
}

/** A labeled run of cards with its add button under them */
export function EditorGroup({
	label,
	listLabel = label,
	children,
	addLabel,
	onAdd,
}: {
	/** A sublabel over the cards, as "From git" */
	label?: string;
	/** The list's accessible name when there's no visible label */
	listLabel?: string;
	children: ReactNode;
	addLabel: string;
	onAdd: () => void;
}) {
	return (
		<div className="flex flex-col gap-2">
			{label && (
				<p className="text-label font-medium text-muted-foreground-text">
					{label}
				</p>
			)}
			<ul aria-label={listLabel} className="flex flex-col gap-2 empty:hidden">
				{children}
			</ul>
			<Button
				type="button"
				variant="outline"
				data-editor-add=""
				onClick={onAdd}
				className="self-start"
			>
				{addLabel}
			</Button>
		</div>
	);
}
