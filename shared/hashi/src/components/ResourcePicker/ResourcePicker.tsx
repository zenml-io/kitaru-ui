import { useState, type ReactNode } from "react";
import { GripVerticalIcon, PlusIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectSeparator,
	SelectTrigger,
} from "@zenml/hashi/primitives/select";

export interface ResourceOption {
	value: string;
	label: string;
	/** A second, mono line: a repository, an identifier */
	detail?: string;
	/** An orb or icon before the label */
	leading?: ReactNode;
}

/** Makes a new resource from the picker: New secret, New environment */
export interface ResourceCreateAction {
	label: string;
	onSelect: () => void;
}

const createRow =
	"text-body text-primary-text flex items-center gap-2 font-medium";

export interface ResourceChecklistProps {
	/** The list's accessible name */
	label: string;
	options: ResourceOption[];
	/** The chosen values, in order */
	value: string[];
	onChange: (value: string[]) => void;
	/** "Move openai" for each handle */
	moveLabel?: (label: string) => string;
	/** A last row; `create` draws the usual one */
	footer?: ReactNode;
	/** A last row that makes a new resource, e.g. New secret */
	create?: ResourceCreateAction;
	className?: string;
}

/**
 * Picks several resources in order (Paper 05 B2: secrets merge in selection order). Chosen rows lead, in their
 * order; drag a handle, or focus it and press the arrow keys, to reorder them.
 */
export function ResourceChecklist({
	label,
	options,
	value,
	onChange,
	moveLabel = (name) => `Move ${name}`,
	footer: footerNode,
	create,
	className,
}: ResourceChecklistProps) {
	const footer =
		footerNode ??
		(create && (
			<button
				type="button"
				onClick={create.onSelect}
				className={cn(
					createRow,
					"focus-visible:outline-ring cursor-pointer rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
				)}
			>
				<PlusIcon aria-hidden className="size-3.5" />
				{create.label}
			</button>
		));
	const [dragging, setDragging] = useState<string | null>(null);
	const chosen = value
		.map((item) => options.find((option) => option.value === item))
		.filter((option): option is ResourceOption => option !== undefined);
	const rest = options.filter((option) => !value.includes(option.value));
	const shown = chosen.map((option) => option.value);
	/** Drops `item` where `target` is */
	const moveTo = (item: string, target: string) => {
		const next = value.filter((other) => other !== item);
		next.splice(
			next.indexOf(target) +
				(value.indexOf(item) < value.indexOf(target) ? 1 : 0),
			0,
			item
		);
		onChange(next);
	};
	/** Swaps `item` with the shown row above or below it; values with no option stay where they are */
	const step = (item: string, by: -1 | 1) => {
		const neighbor = shown[shown.indexOf(item) + by];
		if (!neighbor) return;
		const next = [...value];
		next[value.indexOf(item)] = neighbor;
		next[value.indexOf(neighbor)] = item;
		onChange(next);
	};
	return (
		<ul
			aria-label={label}
			data-slot="resource-checklist"
			className={cn(
				"border-input flex w-full flex-col rounded-lg border",
				className
			)}
		>
			{[...chosen, ...rest].map((option) => {
				const checked = value.includes(option.value);
				return (
					<li
						key={option.value}
						// The row drags, not the handle: Firefox won't start a drag from a button
						draggable={checked}
						onDragStart={(event) => {
							event.dataTransfer.effectAllowed = "move";
							event.dataTransfer.setData("text/plain", option.value);
							setDragging(option.value);
						}}
						onDragEnd={() => setDragging(null)}
						onDragOver={(event) => {
							if (dragging && checked) event.preventDefault();
						}}
						onDrop={(event) => {
							event.preventDefault();
							if (dragging && checked && dragging !== option.value)
								moveTo(dragging, option.value);
							setDragging(null);
						}}
						className={cn(
							"border-muted flex h-8 shrink-0 items-center gap-2 border-b pr-3 pl-1.5 last:border-b-0",
							dragging === option.value && "opacity-50"
						)}
					>
						<button
							type="button"
							aria-label={moveLabel(option.label)}
							disabled={!checked}
							onKeyDown={(event) => {
								if (event.key === "ArrowUp") step(option.value, -1);
								else if (event.key === "ArrowDown") step(option.value, 1);
								else return;
								event.preventDefault();
							}}
							className="flex h-4 shrink-0 cursor-grab items-center rounded-sm text-faint-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40"
						>
							<GripVerticalIcon aria-hidden className="size-3" />
						</button>
						<label className="flex min-w-0 grow cursor-pointer items-center gap-2">
							<Checkbox
								checked={checked}
								onCheckedChange={(next) => {
									onChange(
										next
											? [...value, option.value]
											: value.filter((item) => item !== option.value)
									);
								}}
							/>
							<span className="min-w-0 grow truncate font-mono text-body text-foreground">
								{option.label}
							</span>
						</label>
					</li>
				);
			})}
			{footer && (
				<li className="flex h-8 shrink-0 items-center pr-3 pl-[30px]">
					{footer}
				</li>
			)}
		</ul>
	);
}

export interface ResourceSelectProps {
	options: ResourceOption[];
	value: string | null;
	onChange: (value: string) => void;
	placeholder?: string;
	/** The detail sits beside the label (a bot and its identifier) instead of under it (an environment and its repository) */
	inline?: boolean;
	/** Pairs with a `Field` label; without one, give `aria-label` */
	id?: string;
	"aria-label"?: string;
	/** A last menu item that makes a new resource, e.g. New environment */
	create?: ResourceCreateAction;
	className?: string;
}

// The create item's value; choosing it runs the action and keeps the current choice
const CREATE = "\u0000create";

function OptionLabel({
	option,
	inline,
}: {
	option: ResourceOption;
	inline?: boolean;
}) {
	return (
		<span className="flex min-w-0 grow items-center gap-2 text-left">
			{option.leading}
			<span
				className={cn(
					"flex min-w-0 grow",
					inline ? "items-center gap-2" : "flex-col gap-0.5"
				)}
			>
				<span className="truncate text-body text-foreground">
					{option.label}
				</span>
				{option.detail && (
					<span className="truncate font-mono text-label text-muted-foreground">
						{option.detail}
					</span>
				)}
			</span>
		</span>
	);
}

/** Picks one resource (Paper 05 B2 environment, B5 bot), showing each option's detail. */
export function ResourceSelect({
	options,
	value,
	onChange,
	placeholder,
	inline,
	id,
	"aria-label": ariaLabel,
	create,
	className,
}: ResourceSelectProps) {
	const chosen = options.find((option) => option.value === value);
	return (
		<Select
			value={value}
			onValueChange={(next) => {
				if (next === CREATE) create?.onSelect();
				else if (next !== null) onChange(String(next));
			}}
			items={options.map((option) => ({
				value: option.value,
				label: option.label,
			}))}
		>
			<SelectTrigger
				id={id}
				aria-label={ariaLabel}
				data-slot="resource-select"
				className={cn(
					"w-full rounded-lg px-2.5 py-2",
					// Select's own data-size height would squeeze the detail line
					inline ? "h-9" : "h-auto py-2.5 data-[size=default]:h-auto",
					className
				)}
			>
				{chosen ? (
					<OptionLabel option={chosen} inline={inline} />
				) : (
					<span className="grow text-left text-body text-muted-foreground">
						{placeholder}
					</span>
				)}
			</SelectTrigger>
			<SelectContent alignItemWithTrigger={false}>
				{options.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						<OptionLabel option={option} inline={inline} />
					</SelectItem>
				))}
				{create && (
					<>
						{options.length > 0 && <SelectSeparator />}
						<SelectItem value={CREATE}>
							<span className={createRow}>
								<PlusIcon aria-hidden className="size-3.5" />
								{create.label}
							</span>
						</SelectItem>
					</>
				)}
			</SelectContent>
		</Select>
	);
}
