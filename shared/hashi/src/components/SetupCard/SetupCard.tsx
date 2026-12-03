import {
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentProps,
	type ReactNode,
} from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { CheckIcon, CornerDownLeftIcon } from "lucide-react";

import { dur, ease } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

import { GlideHighlight } from "../GlideHighlight/GlideHighlight";

const settle = `cubic-bezier(${ease.settle.join(",")})`;
/** A little past 1 and back, for marks that pop in */
const overshoot = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** Runs a one-shot Web Animation unless the reader asked for reduced motion; returns its cancel */
function play(
	element: Element | null | undefined,
	keyframes: Keyframe[],
	options: KeyframeAnimationOptions
): () => void {
	if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
		return () => undefined;
	const animation = element.animate(keyframes, {
		fill: "backwards",
		...options,
	});
	return () => animation.cancel();
}

/** True once `value` has differed from its first render, so entrances play on a change and never on load */
function useChanged(value: unknown): boolean {
	const [first] = useState(() => value);
	const [changed, setChanged] = useState(false);
	const differs = !Object.is(first, value);
	if (differs && !changed) setChanged(true);
	return changed || differs;
}

/** `skipped` is a step passed over: its ring stays dashed, its title and meta stay readable */
export type SetupStepState = "done" | "current" | "next" | "skipped";

/**
 * A first-run checklist card (Paper Onboarding H1–H4): one row per step, the current one open. `back` draws the tab
 * above the card that leads out of setup.
 */
export function SetupCard({
	back,
	label,
	children,
	className,
}: {
	back?: { label: string; onClick: () => void };
	/** Names the list of steps for assistive tech */
	label: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="setup-card"
			className={cn("flex w-full max-w-120 flex-col items-start", className)}
		>
			{back && (
				<button
					type="button"
					onClick={back.onClick}
					className="ml-5 flex h-7.25 shrink-0 items-center gap-1.5 rounded-t-lg border border-b-0 border-border bg-card px-2.5 text-label text-muted-foreground-text transition-colors duration-(--motion-feedback) hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
				>
					<CornerDownLeftIcon size={12} strokeWidth={2} aria-hidden />
					{back.label}
				</button>
			)}
			<ol
				aria-label={label}
				className="flex w-full flex-col divide-y divide-divider overflow-clip rounded-lg border border-border bg-card"
			>
				{children}
			</ol>
		</div>
	);
}

/** The step's circle: dashed while ahead, a ring while current, filled with a check once done. On a change it pops and the check draws in. */
function StepMark({
	state,
	arrive,
}: {
	state: SetupStepState;
	arrive: boolean;
}) {
	const ref = useRef<HTMLSpanElement>(null);
	useLayoutEffect(() => {
		if (!arrive || state === "next" || state === "skipped") return;
		const mark = ref.current;
		const stops = [
			play(
				mark,
				[
					{ transform: "scale(0.5)", opacity: 0.4 },
					{ transform: "scale(1)", opacity: 1 },
				],
				{ duration: 320, easing: overshoot }
			),
			play(
				mark?.querySelector("svg"),
				[{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
				{ duration: 280, delay: 140, easing: settle }
			),
		];
		return () => stops.forEach((stop) => stop());
	}, [state, arrive]);
	return (
		<span
			ref={ref}
			className={cn(
				"flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-(--motion-feedback)",
				state === "done"
					? "bg-success"
					: state === "current"
						? "border-primary border-[1.5px]"
						: "border-input border-[1.5px] border-dashed"
			)}
		>
			{state === "done" && (
				<CheckIcon
					size={10}
					strokeWidth={3.5}
					className="text-success-foreground"
					aria-hidden
				/>
			)}
		</span>
	);
}

const stateText: Record<SetupStepState, string> = {
	done: "Done",
	current: "Current step",
	next: "Not started",
	skipped: "Skipped",
};

/**
 * One step. Done and next steps are a 48 px row; the current step opens to its `children` and `action`. When the
 * state changes the body folds open or shut by height, so the card glides between steps instead of jumping: the
 * closing step keeps its last body until the fold ends, the opening one rises in.
 */
export function SetupStep({
	state,
	title,
	meta,
	sub,
	action,
	children,
}: {
	state: SetupStepState;
	title: ReactNode;
	/** After a done or skipped step's title: what was chosen */
	meta?: ReactNode;
	/** Under the current step's title */
	sub?: ReactNode;
	/** The current step's button, at its bottom right */
	action?: ReactNode;
	children?: ReactNode;
}) {
	const titleId = useId();
	const current = state === "current";
	const changed = useChanged(state);
	const body = current ? { sub, action, children } : null;
	// What the step showed while current, kept so its fold can close over it
	const [held, setHeld] = useState(body);
	if (
		body &&
		(body.sub !== held?.sub ||
			body.action !== held?.action ||
			body.children !== held?.children)
	)
		setHeld(body);
	const shown = body ?? held;
	const Title = current ? "h2" : "span";

	return (
		<li
			data-slot="setup-step"
			data-state={state}
			aria-current={current ? "step" : undefined}
			aria-labelledby={current ? titleId : undefined}
			className={cn(
				"ease-settle flex min-w-0 flex-col transition-colors duration-(--motion-settle)",
				current && "bg-secondary"
			)}
		>
			<div className="flex h-12 min-w-0 shrink-0 items-center gap-3 px-3">
				<StepMark state={state} arrive={changed} />
				{!current && <span className="sr-only">{stateText[state]}: </span>}
				<Title
					id={titleId}
					className={cn(
						"text-body shrink-0 transition-colors duration-(--motion-feedback)",
						state === "next"
							? "text-tertiary-foreground"
							: "text-foreground font-medium"
					)}
				>
					{title}
				</Title>
				{(state === "done" || state === "skipped") && meta && (
					<span
						className={cn(
							"text-label text-tertiary-foreground min-w-0 grow truncate",
							changed && "animate-motion-swap [animation-delay:160ms]"
						)}
					>
						{meta}
					</span>
				)}
			</div>
			<div
				inert={!current}
				onTransitionEnd={(event) => {
					if (event.target !== event.currentTarget || current) return;
					setHeld(null);
				}}
				className="grid grid-cols-1 transition-[grid-template-rows] duration-(--motion-roll) ease-settle motion-reduce:transition-none"
				style={{ gridTemplateRows: current ? "1fr" : "0fr" }}
			>
				<div className="min-h-0 overflow-clip [overflow-clip-margin:12px]">
					{shown && (
						<div
							className={cn(
								"flex flex-col gap-3 px-3 pb-3",
								current
									? changed && "animate-motion-swap [animation-delay:80ms]"
									: "opacity-0 transition-opacity duration-(--motion-feedback)"
							)}
						>
							{shown.sub && (
								<p className="-mt-3 ml-7 text-label text-muted-foreground-text">
									{shown.sub}
								</p>
							)}
							{shown.children}
							{shown.action && (
								<div className="flex justify-end gap-2">{shown.action}</div>
							)}
						</div>
					)}
				</div>
			</div>
		</li>
	);
}

/** The white box inside the current step: rows split by a hairline */
export function SetupInset({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="setup-inset"
			className={cn(
				"bg-card border-border divide-divider ml-7 flex flex-col divide-y overflow-clip rounded-lg border max-sm:ml-0",
				className
			)}
		>
			{children}
		</div>
	);
}

/** A labelled row in a SetupInset: an 80 px label, the control, and optional trailing text, cut short when the row runs out of room */
export function SetupField({
	label,
	trailing,
	children,
	className,
}: {
	label: string;
	trailing?: ReactNode;
	children: (id: string) => ReactNode;
	className?: string;
}) {
	const id = useId();
	return (
		<div
			data-slot="setup-field"
			className={cn("flex min-h-10 min-w-0 items-center gap-3 px-3", className)}
		>
			<label
				htmlFor={id}
				className="w-20 shrink-0 text-label text-tertiary-foreground"
			>
				{label}
			</label>
			{/* The control keeps 96 px, so a long slug beside it is cut short instead of squeezing the input out */}
			<div className="flex min-w-24 grow items-center">{children(id)}</div>
			{trailing && (
				<span className="min-w-0 shrink-[10] truncate text-label text-tertiary-foreground">
					{trailing}
				</span>
			)}
		</div>
	);
}

/** The borderless text input a SetupField holds */
export function SetupInput({ className, ...props }: ComponentProps<"input">) {
	return (
		<input
			className={cn(
				"text-body text-foreground placeholder:text-faint-foreground h-10 w-full min-w-0 bg-transparent outline-none",
				className
			)}
			{...props}
		/>
	);
}

export interface SetupChoice {
	value: string;
	label: string;
	/** Quieter mono text after the label, such as a repository path */
	detail?: string;
}

/**
 * One answer out of a few, as 40 px radio rows in a SetupInset; `extra` adds a last row such as "Write your own".
 * The hover highlight glides between rows and the checked dot grows in.
 */
export function SetupChoices({
	label,
	choices,
	value,
	onChange,
	extra,
	className,
}: {
	label: string;
	choices: SetupChoice[];
	value: string | null;
	onChange: (value: string) => void;
	extra?: ReactNode;
	className?: string;
}) {
	return (
		<SetupInset className={className}>
			<GlideHighlight highlightClassName="inset-x-0 rounded-none">
				<RadioGroup
					aria-label={label}
					value={value}
					onValueChange={(next) => onChange(next as string)}
					className="flex flex-col divide-y divide-divider"
				>
					{choices.map((choice) => (
						<label
							key={choice.value}
							data-glide-row
							className="group/choice relative flex h-10 cursor-pointer items-center gap-2.5 px-3 text-body text-muted-foreground-text transition-colors duration-(--motion-feedback) has-data-checked:text-foreground"
						>
							<Radio.Root
								value={choice.value}
								className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-input transition-colors duration-(--motion-feedback) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-primary"
							>
								<Radio.Indicator className="size-1.5 rounded-full bg-primary transition-transform duration-(--motion-feedback) ease-settle data-ending-style:scale-0 data-starting-style:scale-0" />
							</Radio.Root>
							<span className="truncate">{choice.label}</span>
							{choice.detail && (
								<span className="min-w-0 truncate font-mono text-label text-tertiary-foreground">
									{choice.detail}
								</span>
							)}
						</label>
					))}
				</RadioGroup>
				{extra && (
					<div data-glide-row className="relative border-t border-divider">
						{extra}
					</div>
				)}
			</GlideHighlight>
		</SetupInset>
	);
}

/** A service to connect: its icon, name and what connecting adds, then the action or its state */
export function SetupConnection({
	icon,
	name,
	detail,
	action,
}: {
	icon: ReactNode;
	name: string;
	detail: ReactNode;
	action: ReactNode;
}) {
	return (
		<div
			data-slot="setup-connection"
			className="flex min-w-0 items-center gap-2.5 p-3"
		>
			<span className="flex size-6 shrink-0 items-center justify-center">
				{icon}
			</span>
			<div className="flex min-w-0 grow flex-col">
				<span className="text-body font-medium text-foreground">{name}</span>
				<span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-label text-muted-foreground-text">
					{detail}
				</span>
			</div>
			<div className="flex shrink-0 items-center gap-1.5">{action}</div>
		</div>
	);
}

/**
 * "Connected": the success mark and word a SetupConnection shows once it's done. With `arrive` the mark pops and the
 * word unfolds out of it, for a connection that lands while the step is open.
 */
export function SetupConnected({
	label,
	arrive,
}: {
	label: string;
	arrive?: boolean;
}) {
	const markRef = useRef<HTMLSpanElement>(null);
	const labelRef = useRef<HTMLSpanElement>(null);
	useLayoutEffect(() => {
		if (!arrive) return;
		const width = labelRef.current?.offsetWidth ?? 0;
		const stops = [
			play(
				markRef.current,
				[
					{ transform: "scale(0.4)", opacity: 0 },
					{ transform: "scale(1)", opacity: 1 },
				],
				{ duration: 320, easing: overshoot }
			),
			play(
				labelRef.current,
				[
					{ width: "0px", opacity: 0 },
					{ width: `${width}px`, opacity: 1 },
				],
				{ duration: dur.roll * 1000, delay: 120, easing: settle }
			),
		];
		return () => stops.forEach((stop) => stop());
	}, [arrive]);
	return (
		<span className="flex items-center gap-1.5 text-label text-success-text">
			<span
				ref={markRef}
				className="flex size-3.5 shrink-0 items-center justify-center rounded-full bg-success"
			>
				<CheckIcon
					size={9}
					strokeWidth={3.5}
					className="text-success-foreground"
					aria-hidden
				/>
			</span>
			<span
				ref={labelRef}
				className="inline-block overflow-hidden whitespace-nowrap"
			>
				{label}
			</span>
		</span>
	);
}
