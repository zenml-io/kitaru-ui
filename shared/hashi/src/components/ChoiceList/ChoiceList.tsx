import {
	Children,
	createContext,
	useContext,
	useLayoutEffect,
	useRef,
	type ComponentProps,
	type KeyboardEvent,
	type ReactNode,
} from "react";
import { CheckIcon } from "lucide-react";

import { Keycap } from "@zenml/hashi/components/Keycap";
import { cn } from "@zenml/hashi/lib/utils";

const ChoiceContext = createContext<{ multiple: boolean }>({ multiple: false });

type ChoiceListOwnProps = {
	/** `single` is a radio group; `multiple` a group of checkboxes with a box at each row's end */
	mode?: "single" | "multiple";
	/** A ChoiceOtherItem: the last row, kept out of the group's radios */
	other?: ReactNode;
};

const steps: Record<string, number> = {
	ArrowDown: 1,
	ArrowRight: 1,
	ArrowUp: -1,
	ArrowLeft: -1,
};

/** The options of a question. Name it with `aria-labelledby` pointing at the
 * question's id; the props go to the group, which is left out when there are
 * no options. A single list is one tab stop: the arrows move and choose. */
export function ChoiceList({
	mode = "single",
	other,
	className,
	children,
	onKeyDown,
	...props
}: ChoiceListOwnProps &
	Omit<ComponentProps<"div">, keyof ChoiceListOwnProps | "ref">) {
	const multiple = mode === "multiple";
	const group = useRef<HTMLDivElement>(null);

	// One tab stop: the checked radio, else the first that can be chosen.
	useLayoutEffect(() => {
		if (!group.current) return;
		const all = radios(group.current, true);
		if (multiple) {
			// Checkboxes are each a tab stop; undo what a single list set.
			for (const item of all) item.tabIndex = item.disabled ? -1 : 0;
			return;
		}
		const enabled = all.filter((radio) => !radio.disabled);
		const current =
			enabled.find((radio) => radio.getAttribute("aria-checked") === "true") ??
			enabled[0];
		for (const radio of all) radio.tabIndex = radio === current ? 0 : -1;
	});

	const move = (event: KeyboardEvent<HTMLDivElement>) => {
		onKeyDown?.(event);
		const step = steps[event.key];
		if (multiple || !step || event.defaultPrevented) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
			return;
		const enabled = radios(event.currentTarget, false);
		const at = enabled.indexOf(event.target as HTMLButtonElement);
		if (at === -1) return;
		const next = enabled[(at + step + enabled.length) % enabled.length]!;
		event.preventDefault();
		next.focus();
		if (next.getAttribute("aria-checked") !== "true") next.click();
	};

	return (
		<ChoiceContext.Provider value={{ multiple }}>
			<div
				data-slot="choice-list"
				className={cn(
					"flex flex-col gap-1 px-3 pb-3 group-data-[compact]/decision:px-2",
					className
				)}
			>
				{Children.toArray(children).length > 0 ? (
					<div
						{...props}
						ref={group}
						role={multiple ? "group" : "radiogroup"}
						onKeyDown={move}
						className="flex flex-col gap-1"
					>
						{children}
					</div>
				) : null}
				{other}
			</div>
		</ChoiceContext.Provider>
	);
}

function radios(group: HTMLElement, withDisabled: boolean) {
	return [
		...group.querySelectorAll<HTMLButtonElement>(
			'button[role="radio"], button[role="checkbox"]'
		),
	].filter((radio) => withDisabled || !radio.disabled);
}

const row =
	"group/choice flex w-full gap-3 rounded-(--control-radius) px-2 py-2.5 text-left outline-none transition-colors duration-(--motion-feedback) hover:bg-background data-[checked=true]:bg-primary-wash data-[checked=true]:hover:bg-primary-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

function ChoiceNumber({ children }: { children?: ReactNode }) {
	return (
		<Keycap
			aria-hidden
			className={cn(
				// Without a number the cap still holds its place, so labels line up.
				children == null && "invisible",
				"group-focus-within/choice:border-primary group-focus-within/choice:bg-primary group-focus-within/choice:text-primary-foreground group-hover/choice:border-input group-data-[checked=true]/choice:border-primary group-data-[checked=true]/choice:bg-primary group-data-[checked=true]/choice:text-primary-foreground"
			)}
		>
			{children}
		</Keycap>
	);
}

function Box({ checked }: { checked: boolean }) {
	return (
		<span
			aria-hidden
			className={cn(
				"flex size-4 shrink-0 items-center justify-center rounded-[4px] border",
				checked
					? "border-primary bg-primary text-primary-foreground"
					: "border-muted-foreground"
			)}
		>
			{checked ? <CheckIcon className="size-3.5" /> : null}
		</span>
	);
}

type ChoiceItemOwnProps = {
	/** The number on the keycap, which is also the row's shortcut; without one the row has no keycap */
	index?: ReactNode;
	label: ReactNode;
	description?: ReactNode;
	/** Sits after the label, such as a Recommended Badge */
	badge?: ReactNode;
	checked?: boolean;
};

/** One option. A button with the radio or checkbox role its list gives it. */
export function ChoiceItem({
	index,
	label,
	description,
	badge,
	checked = false,
	className,
	disabled,
	...props
}: ChoiceItemOwnProps &
	Omit<ComponentProps<"button">, keyof ChoiceItemOwnProps | "children">) {
	const { multiple } = useContext(ChoiceContext);
	return (
		<button
			type="button"
			{...props}
			data-slot="choice-item"
			data-checked={checked}
			disabled={disabled}
			role={multiple ? "checkbox" : "radio"}
			aria-checked={checked}
			className={cn(
				row,
				description ? "items-start" : "items-center",
				"cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
				className
			)}
		>
			<ChoiceNumber>{index}</ChoiceNumber>
			<span className="flex min-w-0 grow flex-col gap-0.5">
				<span className="flex flex-wrap items-center gap-2">
					<span className="text-body font-medium text-foreground">{label}</span>
					{badge}
				</span>
				{description ? (
					<span className="text-label text-muted-foreground-text">
						{description}
					</span>
				) : null}
			</span>
			{multiple ? <Box checked={checked} /> : null}
		</button>
	);
}

type ChoiceOtherOwnProps = {
	index?: ReactNode;
	/** Shown in the field until something is typed, such as "Other…" */
	placeholder: string;
	/** The field's accessible name */
	label: string;
	value: string;
	onValueChange: (value: string) => void;
};

/** The last row: it reads as an option until it is focused, then it is a text field. Typing chooses it. */
export function ChoiceOtherItem({
	index,
	placeholder,
	label,
	value,
	onValueChange,
	className,
	disabled,
	...props
}: ChoiceOtherOwnProps &
	Omit<
		ComponentProps<"input">,
		keyof ChoiceOtherOwnProps | "type" | "children"
	>) {
	const { multiple } = useContext(ChoiceContext);
	const checked = value !== "";
	return (
		<label
			data-slot="choice-other-item"
			data-checked={checked}
			className={cn(
				row,
				"cursor-text items-center focus-within:bg-primary-wash has-[:focus-visible]:outline-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
				className
			)}
		>
			<ChoiceNumber>{index}</ChoiceNumber>
			<input
				{...props}
				type="text"
				aria-label={label}
				placeholder={placeholder}
				value={value}
				disabled={disabled}
				onChange={(event) => onValueChange(event.target.value)}
				className="min-w-0 grow bg-transparent text-body text-foreground outline-none placeholder:text-muted-foreground-text"
			/>
			{multiple ? <Box checked={checked} /> : null}
		</label>
	);
}

/** A closed question's options: what was offered, with nothing to pick. */
export function ChoiceSummary({ className, ...props }: ComponentProps<"ul">) {
	return (
		<ul
			{...props}
			data-slot="choice-summary"
			className={cn("flex flex-col gap-3 px-5 pb-4", className)}
		/>
	);
}

export function ChoiceSummaryItem({
	label,
	description,
	className,
	...props
}: {
	label: ReactNode;
	description?: ReactNode;
} & Omit<ComponentProps<"li">, "children">) {
	return (
		<li
			{...props}
			data-slot="choice-summary-item"
			className={cn("flex flex-col gap-0.5", className)}
		>
			<span className="text-body font-medium text-muted-foreground-text group-data-[tone=inactive]/decision:text-inactive-text">
				{label}
			</span>
			{description ? (
				<span className="text-label text-muted-foreground-text group-data-[tone=inactive]/decision:text-inactive-text">
					{description}
				</span>
			) : null}
		</li>
	);
}
