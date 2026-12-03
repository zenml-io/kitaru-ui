import { useState } from "react";
import type {
	ComponentProps,
	KeyboardEvent as ReactKeyboardEvent,
	ReactNode,
} from "react";
import {
	ChevronDownIcon,
	ListFilterIcon,
	PlusIcon,
	SearchIcon,
	Trash2Icon,
} from "lucide-react";

import { GlideHighlight } from "@zenml/hashi/components/GlideHighlight";
import { cn } from "@zenml/hashi/lib/utils";
import { Input } from "@zenml/hashi/primitives/input";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@zenml/hashi/primitives/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@zenml/hashi/primitives/select";

export interface ConditionOption {
	value: string;
	label: string;
}

export interface ConditionOperator {
	id: string;
	label: string;
	/** Takes several values at once: "is any of" */
	multiple?: boolean;
	/** Takes no value: "is empty" */
	valueless?: boolean;
	/** Takes two values, from and to: "is between" */
	range?: boolean;
	/** Its own values in place of the field's: "in the last" picks 24 hours, 7 days or 30 days */
	options?: readonly ConditionOption[];
	/** Typed even where the field has options: "contains" */
	typed?: boolean;
}

export interface ConditionField {
	id: string;
	label: string;
	/** A 14px icon beside the field in the list and its row */
	icon?: ReactNode;
	operators: readonly ConditionOperator[];
	/** A closed value set picks from a menu; without one the value is typed */
	options?: readonly ConditionOption[];
	placeholder?: string;
	numeric?: boolean;
	/** A numeric field that only takes whole numbers, such as a count */
	integer?: boolean;
	/** Typed values are dates */
	date?: boolean;
	/** Each rule names a key before its operator, such as a metadata key */
	keyed?: { label: string; placeholder?: string };
	/** Appears in one rule at most */
	once?: boolean;
	/** Always joins with and, whatever the other rules use, as a filter the server applies on its own does */
	alwaysAnd?: boolean;
}

export interface Condition {
	/** How the row joins the one above it; the first row reads "Where" */
	connector: "and" | "or";
	field: string;
	/** The key a keyed field's rule names */
	key?: string;
	operator: string;
	values: readonly string[];
}

/**
 * How rows join. `row`: each row picks and/or, and an or starts a new group, so the filter is an OR of AND-groups.
 * `single`: one and/or holds for every row, as a flat query with one logical operator allows.
 */
export type ConditionConnectors = "row" | "single";

export interface ConditionFilterLabels {
	filter: string;
	where: string;
	and: string;
	or: string;
	connector: string;
	field: string;
	operator: string;
	value: string;
	from: string;
	to: string;
	search: string;
	none: string;
	add: string;
	remove: string;
	clear: string;
	rules: (count: number) => string;
}

const defaultLabels: ConditionFilterLabels = {
	filter: "Filter",
	where: "Where",
	and: "And",
	or: "Or",
	connector: "Joins with",
	field: "Field",
	operator: "Operator",
	value: "Value",
	from: "From",
	to: "To",
	search: "Filter by…",
	none: "No fields match",
	add: "Add filter rule",
	remove: "Remove rule",
	clear: "Delete filter",
	rules: (count) => `${count} ${count === 1 ? "rule" : "rules"}`,
};

const fieldOf = (fields: readonly ConditionField[], id: string) =>
	fields.find((field) => field.id === id) ?? fields[0]!;
const operatorOf = (field: ConditionField, id: string) =>
	field.operators.find((operator) => operator.id === id) ?? field.operators[0]!;
// Values carry over an operator switch only between operators that take the same kind of value
const valueKind = (operator: ConditionOperator) =>
	operator.valueless
		? "none"
		: operator.range
			? "range"
			: operator.options
				? `own ${operator.id}`
				: operator.typed
					? "typed"
					: "field";

/**
 * Filled in enough to filter by: its key where the field is keyed, then as many values as the operator takes, numbers
 * where the field is numeric and whole ones where it is integer
 */
export function isCompleteCondition(
	fields: readonly ConditionField[],
	condition: Condition
) {
	const field = fieldOf(fields, condition.field);
	const operator = operatorOf(field, condition.operator);
	if (field.keyed && !condition.key?.trim()) return false;
	if (operator.valueless) return true;
	const values = condition.values.filter((value) => value.trim() !== "");
	if (values.length < (operator.range ? 2 : 1)) return false;
	const { numeric, integer } = field;
	if ((!numeric && !integer) || operator.options) return true;
	// Number, not parseFloat: "0.05junk" isn't a number
	return values.every((value) => {
		const number = Number(value);
		return Number.isFinite(number) && (!integer || Number.isInteger(number));
	});
}

/** A rule's two halves: "status is not" and "completed" */
export function conditionParts(
	fields: readonly ConditionField[],
	condition: Condition
) {
	const field = fieldOf(fields, condition.field);
	const operator = operatorOf(field, condition.operator);
	const options = operator.options ?? field.options;
	const value = condition.values
		.map(
			(value) =>
				options?.find((option) => option.value === value)?.label ?? value
		)
		.join(operator.range ? " – " : ", ");
	const key = field.keyed ? ` ${condition.key ?? ""}` : "";
	return { label: `${field.label}${key} ${operator.label}`, value };
}

/** The conditions as one line of prose, connectors kept: "status is failed or origin is replay" */
export function conditionsText(
	fields: readonly ConditionField[],
	conditions: readonly Condition[]
) {
	return conditions
		.map((condition, index) => {
			const { label, value } = conditionParts(fields, condition);
			const rule = value ? `${label} ${value}` : label;
			const connector = fieldOf(fields, condition.field).alwaysAnd
				? "and"
				: condition.connector;
			return index === 0 ? rule : `${connector} ${rule}`;
		})
		.join(" ");
}

/** Rows grouped as the connectors read: an OR of AND-groups */
export function conditionGroups(conditions: readonly Condition[]) {
	const groups: Condition[][] = [];
	for (const condition of conditions) {
		const current = groups.at(-1);
		if (!current || condition.connector === "or") groups.push([condition]);
		else current.push(condition);
	}
	return groups;
}

const control =
	"text-body h-7 data-[size=sm]:h-7 min-w-0 gap-1 px-2 [&_svg:not([class*='size-'])]:size-3.5";
const menuRow =
	"text-body relative z-10 flex h-8 w-full cursor-pointer items-center gap-2 rounded-sm px-2 text-left outline-none";

export interface ConditionFilterProps {
	fields: readonly ConditionField[];
	conditions: readonly Condition[];
	/** Receives the complete rows on every change; rows still being filled in stay in the popover */
	onApply: (conditions: Condition[]) => void;
	connectors?: ConditionConnectors;
	labels?: Partial<ConditionFilterLabels>;
	align?: ComponentProps<typeof PopoverContent>["align"];
	className?: string;
	renderValue?: (props: {
		field: ConditionField;
		operator: ConditionOperator;
		condition: Condition;
		onChange: (condition: Condition) => void;
		defaultControl: ReactNode;
	}) => ReactNode;
}

/**
 * The toolbar's filter, after Notion's: the trigger reads the applied rules back, an empty filter opens on the field
 * list, and each rule is a field, an operator and a value that applies as it changes.
 */
export function ConditionFilter({
	fields,
	conditions,
	onApply,
	connectors = "row",
	labels: labelsProp,
	align = "start",
	className,
	renderValue,
}: ConditionFilterProps) {
	const labels = { ...defaultLabels, ...labelsProp };
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState<Condition[]>([]);
	const [picking, setPicking] = useState(false);

	const commit = (rows: Condition[]) => {
		setDraft(rows);
		const complete = rows.filter((row) => isCompleteCondition(fields, row));
		if (JSON.stringify(complete) !== JSON.stringify(conditions))
			onApply(complete);
	};
	const changeOpen = (next: boolean) => {
		setOpen(next);
		if (next) {
			setDraft([...conditions]);
			setPicking(conditions.length === 0);
		}
	};
	const joinedBy = draft[1]?.connector ?? "and";
	const change = (index: number, next: Partial<Condition>) =>
		commit(
			draft.map((row, at) => {
				if (at === index) return { ...row, ...next };
				// One connector holds for every row
				return connectors === "single" && next.connector && at > 0
					? { ...row, connector: next.connector }
					: row;
			})
		);
	const add = (id: string) => {
		const field = fieldOf(fields, id);
		commit([
			...draft,
			{
				connector: joinedBy,
				field: id,
				operator: field.operators[0]!.id,
				values: [],
			},
		]);
		setPicking(false);
	};
	const unused = (row?: Condition) =>
		fields.filter(
			(option) =>
				!option.once ||
				option.id === row?.field ||
				!draft.some((taken) => taken.field === option.id)
		);

	const applied = conditions.length;
	const first = conditions[0] && conditionParts(fields, conditions[0]);
	const summary =
		applied === 1 && first
			? `${first.label} ${first.value}`.trim()
			: labels.rules(applied);

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger
				render={
					<button
						type="button"
						data-slot="condition-filter-trigger"
						className={cn(
							"text-body focus-visible:outline-primary flex h-7 max-w-64 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm px-2 font-medium transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
							applied === 0
								? "border-border text-foreground hover:bg-secondary data-[popup-open]:bg-secondary border"
								: "bg-primary-wash text-primary-text",
							className
						)}
					>
						<ListFilterIcon aria-hidden className="size-3.5 shrink-0" />
						{applied === 0 ? (
							labels.filter
						) : (
							<>
								<span className="sr-only">{labels.filter}: </span>
								{/* A long rule gives way to its count where the toolbar is narrow */}
								<span className="truncate @max-4xl:hidden">{summary}</span>
								<span className="hidden shrink-0 @max-4xl:inline">
									{labels.rules(applied)}
								</span>
								<ChevronDownIcon aria-hidden className="size-3 shrink-0" />
							</>
						)}
					</button>
				}
			/>
			<PopoverContent
				aria-label={labels.filter}
				data-condition-filter=""
				align={align}
				className={cn(
					"max-w-[calc(100vw-1rem)] gap-0 overflow-x-auto p-1 shadow-none",
					// The widest rule sets the width, so two dates fit side by side
					picking ? "w-60" : "w-max min-w-136"
				)}
			>
				{picking ? (
					<FieldList
						fields={unused()}
						labels={labels}
						onPick={add}
						onBack={draft.length > 0 ? () => setPicking(false) : undefined}
					/>
				) : (
					<div className="flex flex-col">
						<div className="flex flex-col gap-1 p-2">
							{draft.map((condition, index) => {
								const field = fieldOf(fields, condition.field);
								const operator = operatorOf(field, condition.operator);
								const offered = unused(condition);
								const defaultControl = (
									<ValueControl
										field={field}
										operator={operator}
										values={condition.values}
										labels={labels}
										onChange={(values) => change(index, { values })}
									/>
								);
								return (
									<div key={index} className="flex items-center gap-1.5">
										<span className="flex w-16 shrink-0">
											{index === 0 || field.alwaysAnd ? (
												<span className="pl-1 text-body text-muted-foreground">
													{index === 0 ? labels.where : labels.and}
												</span>
											) : (
												<Select
													value={
														connectors === "single"
															? joinedBy
															: condition.connector
													}
													items={[
														{ value: "and", label: labels.and },
														{ value: "or", label: labels.or },
													]}
													onValueChange={(next) =>
														next && change(index, { connector: next })
													}
												>
													<SelectTrigger
														size="sm"
														aria-label={labels.connector}
														className={cn(control, "w-16")}
													>
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="and">{labels.and}</SelectItem>
														<SelectItem value="or">{labels.or}</SelectItem>
													</SelectContent>
												</Select>
											)}
										</span>
										<Select
											value={condition.field}
											items={offered.map((option) => ({
												value: option.id,
												label: option.label,
											}))}
											onValueChange={(id) => {
												if (!id) return;
												change(index, {
													field: id,
													key: undefined,
													operator: fieldOf(fields, id).operators[0]!.id,
													values: [],
												});
											}}
										>
											<SelectTrigger
												size="sm"
												aria-label={labels.field}
												// Narrow screens tighten the columns so a rule fits 640px
												className={cn(control, "w-32 shrink-0 max-md:w-28")}
											>
												<span className="flex min-w-0 items-center gap-1.5">
													<span
														aria-hidden
														className="flex shrink-0 text-muted-foreground"
													>
														{field.icon}
													</span>
													<span className="truncate">{field.label}</span>
												</span>
											</SelectTrigger>
											<SelectContent alignItemWithTrigger={false}>
												{offered.map((option) => (
													<SelectItem key={option.id} value={option.id}>
														<span className="flex items-center gap-2">
															<span
																aria-hidden
																className="flex shrink-0 text-muted-foreground"
															>
																{option.icon}
															</span>
															{option.label}
														</span>
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										{field.keyed && (
											<Input
												aria-label={field.keyed.label}
												value={condition.key ?? ""}
												placeholder={
													field.keyed.placeholder ?? field.keyed.label
												}
												onChange={(event) =>
													change(index, { key: event.target.value })
												}
												className={cn(
													control,
													"md:text-body w-24 shrink-0 max-md:w-20"
												)}
											/>
										)}
										<Select
											value={operator.id}
											items={field.operators.map((option) => ({
												value: option.id,
												label: option.label,
											}))}
											onValueChange={(id) => {
												if (!id) return;
												const next = operatorOf(field, id);
												const kept =
													valueKind(next) === valueKind(operator)
														? condition.values
														: [];
												change(index, {
													operator: id,
													// A one-value operator keeps the first of several
													values:
														next.multiple || next.range
															? kept
															: kept.slice(0, 1),
												});
											}}
										>
											<SelectTrigger
												size="sm"
												aria-label={labels.operator}
												className={cn(control, "w-28 shrink-0")}
											>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{field.operators.map((option) => (
													<SelectItem key={option.id} value={option.id}>
														{option.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										{renderValue
											? renderValue({
													field,
													operator,
													condition,
													onChange: (next) => change(index, next),
													defaultControl,
												})
											: defaultControl}
										<Tooltip>
											<TooltipTrigger
												render={
													<button
														type="button"
														aria-label={labels.remove}
														className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-sm text-keycap hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
														onClick={() =>
															commit(draft.filter((_, at) => at !== index))
														}
													/>
												}
											>
												<Trash2Icon aria-hidden className="size-3.5" />
											</TooltipTrigger>
											<TooltipContent side="top">
												{labels.remove}
											</TooltipContent>
										</Tooltip>
									</div>
								);
							})}
						</div>
						<GlideHighlight
							rowSelector="[data-filter-action]"
							highlightClassName="inset-x-0 rounded-sm bg-muted"
							className="flex flex-col"
						>
							{unused().length > 0 && (
								<button
									type="button"
									data-filter-action=""
									className={cn(menuRow, "text-muted-foreground-text")}
									onClick={() => setPicking(true)}
								>
									<PlusIcon aria-hidden className="size-3.5" />
									{labels.add}
								</button>
							)}
							<div role="separator" className="mx-2 my-1 h-px bg-muted" />
							<button
								type="button"
								data-filter-action=""
								className={cn(menuRow, "text-foreground")}
								onClick={() => {
									commit([]);
									setOpen(false);
								}}
							>
								<Trash2Icon aria-hidden className="size-3.5 text-keycap" />
								{labels.clear}
							</button>
						</GlideHighlight>
					</div>
				)}
			</PopoverContent>
		</Popover>
	);
}

/** Notion's "Filter by…": search the fields, then pick one to start a rule */
function FieldList({
	fields,
	labels,
	onPick,
	onBack,
}: {
	fields: readonly ConditionField[];
	labels: ConditionFilterLabels;
	onPick: (id: string) => void;
	onBack?: () => void;
}) {
	const [query, setQuery] = useState("");
	const [active, setActive] = useState(0);
	const q = query.trim().toLowerCase();
	const matching = fields.filter(
		(field) => !q || field.label.toLowerCase().includes(q)
	);
	const at = Math.min(active, Math.max(matching.length - 1, 0));
	const onKeyDown = (event: ReactKeyboardEvent) => {
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			const step = event.key === "ArrowDown" ? 1 : -1;
			setActive((at + step + matching.length) % Math.max(matching.length, 1));
		} else if (event.key === "Enter" && matching[at]) {
			event.preventDefault();
			onPick(matching[at].id);
		} else if (event.key === "Escape" && onBack) {
			// Back to the rules rather than closing the filter
			event.preventDefault();
			event.stopPropagation();
			onBack();
		}
	};
	return (
		<div className="flex flex-col gap-1">
			<label className="flex h-8 items-center gap-2 rounded-sm border border-border px-2 focus-within:border-ring">
				<SearchIcon
					aria-hidden
					className="size-3.5 shrink-0 text-tertiary-foreground"
				/>
				<input
					autoFocus
					role="combobox"
					aria-expanded
					aria-controls="condition-filter-fields"
					aria-activedescendant={
						matching[at] ? `condition-field-${matching[at].id}` : undefined
					}
					value={query}
					aria-label={labels.search}
					placeholder={labels.search}
					onChange={(event) => {
						setQuery(event.target.value);
						setActive(0);
					}}
					onKeyDown={onKeyDown}
					className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-tertiary-foreground"
				/>
			</label>
			{matching.length === 0 ? (
				<div className="flex h-8 items-center px-2 text-body text-tertiary-foreground">
					{labels.none}
				</div>
			) : (
				<GlideHighlight
					id="condition-filter-fields"
					role="listbox"
					aria-label={labels.field}
					rowSelector="[role=option]"
					activeSelector="[data-active=true]"
					highlightClassName="inset-x-0 rounded-sm bg-muted"
					className="flex flex-col"
				>
					{matching.map((field, index) => (
						<div
							key={field.id}
							id={`condition-field-${field.id}`}
							role="option"
							aria-selected={index === at}
							data-active={index === at}
							onMouseMove={() => setActive(index)}
							onClick={() => onPick(field.id)}
							className={cn(menuRow, "text-foreground")}
						>
							<span aria-hidden className="flex shrink-0 text-muted-foreground">
								{field.icon}
							</span>
							{field.label}
						</div>
					))}
				</GlideHighlight>
			)}
		</div>
	);
}

function ValueControl({
	field,
	operator,
	values,
	labels,
	onChange,
}: {
	field: ConditionField;
	operator: ConditionOperator;
	values: readonly string[];
	labels: ConditionFilterLabels;
	onChange: (values: string[]) => void;
}) {
	const label = labels.value;
	const multiple = operator.multiple ?? false;
	const options =
		operator.options ?? (operator.typed ? undefined : field.options);
	const value = cn(
		control,
		"min-w-40 flex-1 border-transparent bg-muted max-md:min-w-32 dark:bg-muted"
	);
	// Keeps the remove button in its column
	if (operator.valueless)
		return <span className="min-w-40 flex-1 max-md:min-w-32" />;
	const typed = (at: number, name: string) => (
		<Input
			aria-label={name}
			type={field.date ? "date" : "text"}
			value={values[at] ?? ""}
			inputMode={
				field.integer ? "numeric" : field.numeric ? "decimal" : undefined
			}
			placeholder={field.placeholder ?? name}
			onChange={(event) => {
				const next = [...values];
				next[at] = event.target.value;
				onChange(next);
			}}
			className={cn(value, "md:text-body")}
		/>
	);
	if (operator.range)
		return (
			<span className="flex min-w-68 flex-1 gap-1 max-md:min-w-32 max-md:flex-col [&>*]:min-w-0">
				{typed(0, labels.from)}
				{typed(1, labels.to)}
			</span>
		);
	if (!options) return typed(0, label);
	const labelOf = (option: string) =>
		options.find((item) => item.value === option)?.label ?? option;
	if (multiple)
		return (
			<Select
				// Its own instance: Base UI keeps a single select's null value across a switch
				key="multiple"
				multiple
				value={[...values]}
				onValueChange={(next) => onChange(next)}
			>
				<SelectTrigger size="sm" aria-label={label} className={value}>
					<SelectValue>
						{(picked: string[] | null) =>
							!picked || picked.length === 0 ? (
								<span className="text-muted-foreground">
									{field.placeholder ?? label}
								</span>
							) : (
								<span className="truncate">
									{picked.map(labelOf).join(", ")}
								</span>
							)
						}
					</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		);
	return (
		<Select
			key="single"
			value={values[0] ?? null}
			items={options.map((option) => ({ ...option }))}
			onValueChange={(next) => next && onChange([next])}
		>
			<SelectTrigger size="sm" aria-label={label} className={value}>
				<SelectValue placeholder={field.placeholder ?? label} />
			</SelectTrigger>
			<SelectContent>
				{options.map((option) => (
					<SelectItem key={option.value} value={option.value}>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
