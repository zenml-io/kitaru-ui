import type { ReactNode } from "react";
import {
	ChevronRightIcon,
	CircleAlertIcon,
	CircleCheckIcon,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Spinner } from "../Spinner/Spinner";

/** What a row's end shows: nothing, a New or Existing tag, a spinner while it is made, a check once it is, or a failure mark. */
export type StackPreviewRowState =
	| "idle"
	| "new"
	| "existing"
	| "loading"
	| "done"
	| "failed";

export interface StackPreviewRow {
	id: string;
	/** The component type, e.g. "Artifact store". */
	type: string;
	/** A 16px logo. */
	icon?: ReactNode;
	/** The component's name; empty shows a dash. */
	value?: string;
	/** Shown faint in place of the dash while the row has no value, e.g. "New orchestrator…"; the logo slot closes up. */
	placeholder?: string;
	/** Names in code type, like a bucket or a resource. Labels such as "IAM role" stay in the sans. */
	mono?: boolean;
	state?: StackPreviewRowState;
	/** The row the flow is on now. */
	active?: boolean;
	/** The row was just added, so it grows into the list. */
	live?: boolean;
	/** Makes the row a button that opens this component, with a chevron at its end. */
	onSelect?: () => void;
}

export interface StackPreviewProps {
	nameLabel?: string;
	/** The stack's name; empty shows the placeholder. */
	name?: string;
	namePlaceholder?: string;
	componentsLabel?: string;
	rows: readonly StackPreviewRow[];
	newLabel?: string;
	existingLabel?: string;
	/** Names a row's end mark for screen readers. */
	stateLabels?: Partial<Record<StackPreviewRowState, string>>;
	/** A row under the list, such as "Add component type". */
	footer?: ReactNode;
	className?: string;
}

const defaultStateLabels: Record<StackPreviewRowState, string> = {
	idle: "",
	new: "New",
	existing: "Existing",
	loading: "Creating",
	done: "Ready",
	failed: "Failed",
};

function End({
	state,
	newLabel,
	existingLabel,
	label,
}: {
	state: StackPreviewRowState;
	newLabel: string;
	existingLabel: string;
	label: string;
}) {
	if (state === "new")
		return (
			<span className="inline-flex h-5 shrink-0 items-center rounded-sm bg-primary-muted px-1.5 text-label text-primary-text">
				{newLabel}
			</span>
		);
	if (state === "existing")
		return (
			<span className="inline-flex h-5 shrink-0 items-center rounded-sm border border-border px-1.5 text-label text-muted-foreground-text">
				{existingLabel}
			</span>
		);
	if (state === "loading")
		return (
			<span role="img" aria-label={label} className="flex shrink-0">
				<Spinner size={16} className="text-tertiary-foreground" />
			</span>
		);
	if (state === "done")
		return (
			<CircleCheckIcon
				role="img"
				aria-label={label}
				className="size-4 shrink-0 text-success"
			/>
		);
	if (state === "failed")
		return (
			<CircleAlertIcon
				role="img"
				aria-label={label}
				className="size-4 shrink-0 text-destructive"
			/>
		);
	return null;
}

function Body({
	onSelect,
	className,
	children,
}: {
	onSelect?: () => void;
	className: string;
	children: ReactNode;
}) {
	return onSelect ? (
		<button
			type="button"
			onClick={onSelect}
			className={cn(
				className,
				"focus-visible:outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2"
			)}
		>
			{children}
		</button>
	) : (
		<div className={className}>{children}</div>
	);
}

/** The stack so far, beside a flow: its name and one row per component with its logo, name and state. */
export function StackPreview({
	nameLabel = "Name",
	name,
	namePlaceholder,
	componentsLabel = "Components",
	rows,
	newLabel = "New",
	existingLabel = "Existing",
	stateLabels,
	footer,
	className,
}: StackPreviewProps) {
	const labels = { ...defaultStateLabels, ...stateLabels };
	return (
		<aside
			data-slot="stack-preview"
			className={cn(
				"border-border flex w-100 shrink-0 flex-col gap-5 border-l px-5 py-6",
				className
			)}
		>
			<div className="flex flex-col gap-1.5">
				<span className="text-label font-medium text-muted-foreground">
					{nameLabel}
				</span>
				<div className="flex h-9 items-center rounded-lg border border-border bg-card px-3">
					<span
						className={cn(
							"text-body min-w-0 truncate",
							name ? "text-foreground font-mono" : "text-faint-foreground"
						)}
					>
						{name || namePlaceholder}
					</span>
				</div>
			</div>
			<span className="text-label font-medium text-muted-foreground">
				{componentsLabel}
			</span>
			<ul className="overflow-clip rounded-lg border border-border bg-card">
				{rows.map((row) => {
					const state = row.state ?? "idle";
					return (
						<li
							key={row.id}
							data-slot="stack-preview-row"
							data-live={row.live ? "" : undefined}
							className="grid grid-rows-[1fr]"
						>
							<Body
								onSelect={row.onSelect}
								className={cn(
									"border-muted flex h-11 min-h-0 w-full items-center gap-2.5 overflow-y-clip border-b px-3 text-left transition-colors duration-150 in-[li:last-child]:border-b-0",
									row.active && "bg-primary-muted"
								)}
							>
								<span className="w-28 shrink-0 truncate text-label text-tertiary-foreground">
									{row.type}
								</span>
								{(row.icon || row.value || !row.placeholder) && (
									<span
										aria-hidden
										className="flex size-4 shrink-0 items-center justify-center [&_img]:size-4 [&_svg]:size-4"
									>
										{row.icon}
									</span>
								)}
								<span
									className={cn(
										"text-body min-w-0 grow truncate",
										row.value ? "text-foreground" : "text-faint-foreground",
										row.mono && "font-mono"
									)}
								>
									{row.value || row.placeholder || "—"}
								</span>
								<End
									state={state}
									newLabel={newLabel}
									existingLabel={existingLabel}
									label={labels[state]}
								/>
								{row.onSelect && (
									<ChevronRightIcon
										aria-hidden
										className="size-3.5 shrink-0 text-tertiary-foreground"
									/>
								)}
							</Body>
						</li>
					);
				})}
				{footer && (
					<li
						data-slot="stack-preview-footer"
						className="border-t border-muted"
					>
						{footer}
					</li>
				)}
			</ul>
		</aside>
	);
}
