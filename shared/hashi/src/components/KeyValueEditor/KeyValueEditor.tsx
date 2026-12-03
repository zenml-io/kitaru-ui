import { useEffect, useRef, useState, type ReactNode } from "react";
import { EyeIcon, EyeOffIcon, PlusIcon, XIcon } from "lucide-react";

import { Badge } from "@zenml/hashi/primitives/badge";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Input } from "@zenml/hashi/primitives/input";

export type KeyValueRow = {
	id: string;
	key: string;
	value: string;
	/** Added in this edit; shows a "New" chip on the key. */
	isNew?: boolean;
	/** A line under the row, such as the references a key change would break. */
	warning?: ReactNode;
};

type KeyValueEditorProps = {
	rows: KeyValueRow[];
	onChange: (rows: KeyValueRow[]) => void;
	keyLabel?: string;
	valueLabel?: string;
	addLabel?: string;
	/** Hides values until a row's eye toggle reveals them. */
	masked?: boolean;
	/** Shows every masked value at once and drops the per-row eyes, for a
	 * form with one Show for the whole list. */
	revealed?: boolean;
};

/** Secrets and component configs as key/value rows with unique keys. */
export function KeyValueEditor({
	rows,
	onChange,
	keyLabel = "Key",
	valueLabel = "Value",
	addLabel = "Add key",
	masked = true,
	revealed: revealAll,
}: KeyValueEditorProps) {
	const rowEyes = masked && revealAll === undefined;
	const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
	const keyInputs = useRef(new Map<string, HTMLInputElement>());
	const pendingFocus = useRef<string | null>(null);

	useEffect(() => {
		if (pendingFocus.current === null) return;
		keyInputs.current.get(pendingFocus.current)?.focus();
		pendingFocus.current = null;
	}, [rows]);

	const keyCounts = new Map<string, number>();
	for (const row of rows) {
		keyCounts.set(row.key, (keyCounts.get(row.key) ?? 0) + 1);
	}

	function updateRow(id: string, patch: Partial<KeyValueRow>) {
		onChange(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
	}

	function addRow() {
		const id = crypto.randomUUID();
		pendingFocus.current = id;
		onChange([...rows, { id, key: "", value: "", isNew: true }]);
	}

	function toggleReveal(id: string) {
		setRevealed((current) => {
			const next = new Set(current);
			if (!next.delete(id)) next.add(id);
			return next;
		});
	}

	return (
		<div data-slot="key-value-editor" className="flex flex-col gap-2">
			{rows.length > 0 && (
				<div className="flex gap-2 text-label font-medium text-muted-foreground">
					<span className="w-44 shrink-0">{keyLabel}</span>
					<span className="min-w-0 flex-1">{valueLabel}</span>
					<span className="w-7 shrink-0" aria-hidden />
				</div>
			)}
			{rows.map((row) => {
				const isDuplicate = row.key !== "" && keyCounts.get(row.key) !== 1;
				const warning = isDuplicate ? "Duplicate key" : row.warning;
				const isHidden =
					masked &&
					(revealAll === undefined ? !revealed.has(row.id) : !revealAll);
				return (
					<div key={row.id} className="flex flex-col gap-1">
						<div className="flex items-center gap-2">
							<div className="relative w-44 shrink-0">
								<Input
									ref={(node) => {
										if (node) keyInputs.current.set(row.id, node);
										else keyInputs.current.delete(row.id);
									}}
									value={row.key}
									onChange={(event) =>
										updateRow(row.id, { key: event.target.value })
									}
									aria-label={keyLabel}
									aria-invalid={isDuplicate || undefined}
									spellCheck={false}
									autoComplete="off"
									className={`h-8 font-mono ${row.isNew ? "pr-12" : ""}`}
								/>
								{row.isNew && (
									<Badge
										variant="success"
										emphasis="light"
										className="pointer-events-none absolute top-1/2 right-1 h-5 -translate-y-1/2 rounded-sm font-medium"
									>
										New
									</Badge>
								)}
							</div>
							<div className="relative min-w-0 flex-1">
								<Input
									type={isHidden ? "password" : "text"}
									value={row.value}
									onChange={(event) =>
										updateRow(row.id, { value: event.target.value })
									}
									aria-label={valueLabel}
									spellCheck={false}
									autoComplete="off"
									className={`h-8 font-mono ${rowEyes ? "pr-8" : ""}`}
								/>
								{rowEyes && (
									<IconButton
										size="icon-xs"
										label={isHidden ? "Show value" : "Hide value"}
										aria-pressed={!isHidden}
										onClick={() => toggleReveal(row.id)}
										className="absolute top-1/2 right-1 -translate-y-1/2 text-tertiary-foreground"
										icon={
											isHidden ? (
												<EyeIcon className="size-3.5" />
											) : (
												<EyeOffIcon className="size-3.5" />
											)
										}
									/>
								)}
							</div>
							<IconButton
								label={`Remove ${row.key || "row"}`}
								onClick={() => onChange(rows.filter((r) => r.id !== row.id))}
								className="shrink-0 text-muted-foreground"
								icon={<XIcon className="size-3.5" />}
							/>
						</div>
						{warning && (
							<p className="text-label text-warning-text" role="status">
								{warning}
							</p>
						)}
					</div>
				);
			})}
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="self-start font-medium"
				onClick={addRow}
			>
				<PlusIcon className="size-3.5 text-keycap" />
				{addLabel}
			</Button>
		</div>
	);
}
