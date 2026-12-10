"use client";

import * as React from "react";

import { cn } from "../../lib/utils";
import { inputFieldClassName } from "../input/input";

type InputOTPProps = {
	value: string;
	onChange: (value: string) => void;
	onComplete?: (value: string) => void;
	length?: number;
	id?: string;
	name?: string;
	disabled?: boolean;
	autoFocus?: boolean;
	invalid?: boolean;
	className?: string;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
	ref?: React.Ref<HTMLInputElement>;
};

const NON_DIGITS = /\D+/g;
const emptySubscribe = () => () => {};

/**
 * Six-slot numeric verification code input backed by one native `<input>` for
 * reliable one-time-code autofill, paste, keyboard navigation, and screen-reader semantics.
 * Renders a visible native input before hydration so no-JS form submission stays usable.
 */
function InputOTP({
	value,
	onChange,
	onComplete,
	length = 6,
	id,
	name,
	disabled = false,
	autoFocus = false,
	invalid = false,
	className,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	"aria-describedby": ariaDescribedBy,
	ref,
}: InputOTPProps) {
	const hydrated = React.useSyncExternalStore(
		emptySubscribe,
		() => true,
		() => false
	);
	const [focused, setFocused] = React.useState(false);
	const [selection, setSelection] = React.useState<[number, number]>([0, 0]);
	const cleanValue = value.replace(NON_DIGITS, "").slice(0, length);

	function updateValue(raw: string, allowRepeatComplete = false) {
		const next = raw.replace(NON_DIGITS, "").slice(0, length);
		if (next === cleanValue) {
			if (allowRepeatComplete && next.length === length) onComplete?.(next);
			return;
		}
		onChange(next);
		if (next.length === length) onComplete?.(next);
	}

	function syncSelection(target: HTMLInputElement) {
		const start = target.selectionStart ?? cleanValue.length;
		const end = target.selectionEnd ?? start;
		setSelection([start, end]);
	}

	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
		// From the end of a full code (index === length), ArrowLeft moves straight
		// to the penultimate slot instead of consuming a dead keypress on the last slot.
		if (
			event.key === "ArrowLeft" &&
			!event.shiftKey &&
			event.currentTarget.selectionStart === length &&
			event.currentTarget.selectionEnd === length &&
			length >= 2
		) {
			event.preventDefault();
			const targetIndex = length - 2;
			event.currentTarget.setSelectionRange(targetIndex, targetIndex);
			setSelection([targetIndex, targetIndex]);
			return;
		}
		// When an invalid full code is shown, typing a digit replaces it cleanly.
		if (
			invalid &&
			cleanValue.length === length &&
			!event.ctrlKey &&
			!event.metaKey &&
			!event.altKey &&
			/^[0-9]$/.test(event.key)
		) {
			event.preventDefault();
			updateValue(event.key);
			setSelection([1, 1]);
		}
	}

	if (!hydrated) {
		return (
			<input
				ref={ref}
				id={id}
				name={name}
				type="text"
				inputMode="numeric"
				autoComplete="one-time-code"
				pattern={`[0-9]{${length}}`}
				maxLength={length}
				defaultValue={cleanValue}
				disabled={disabled}
				autoFocus={autoFocus}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledBy}
				aria-describedby={ariaDescribedBy}
				aria-invalid={invalid || undefined}
				data-slot="input"
				className={cn(
					inputFieldClassName,
					"h-(--field-height) px-(--field-px) py-1 text-base tracking-widest tabular-nums md:text-(length:--field-text-md)",
					className
				)}
			/>
		);
	}

	const [selStart, selEnd] = selection;
	const hasRange = selEnd > selStart;
	const activeIndex = Math.min(selStart, length - 1);

	return (
		<div
			data-slot="input-otp"
			data-disabled={disabled || undefined}
			data-invalid={invalid || undefined}
			className={cn("relative flex w-full gap-2", className)}
		>
			<input
				ref={ref}
				id={id}
				name={name}
				type="text"
				inputMode="numeric"
				autoComplete="one-time-code"
				pattern="[0-9]*"
				value={cleanValue}
				disabled={disabled}
				autoFocus={autoFocus}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledBy}
				aria-describedby={ariaDescribedBy}
				aria-invalid={invalid || undefined}
				onFocus={(event) => {
					setFocused(true);
					const end = event.currentTarget.value.length;
					event.currentTarget.setSelectionRange(end, end);
					setSelection([end, end]);
				}}
				onBlur={() => setFocused(false)}
				onSelect={(event) => syncSelection(event.currentTarget)}
				onKeyUp={(event) => syncSelection(event.currentTarget)}
				onKeyDown={handleKeyDown}
				onChange={(event) => {
					const raw = event.currentTarget.value;
					const digits = raw.replace(NON_DIGITS, "");
					// Support software keyboards / IMEs inserting a digit after an invalid full code without keydown.
					if (
						invalid &&
						cleanValue.length === length &&
						digits.length > length &&
						digits.startsWith(cleanValue)
					) {
						const replacement = digits.slice(
							cleanValue.length,
							cleanValue.length + length
						);
						updateValue(replacement, replacement.length === length);
						const pos = replacement.length;
						event.currentTarget.setSelectionRange(pos, pos);
						setSelection([pos, pos]);
						return;
					}
					updateValue(raw);
					syncSelection(event.currentTarget);
				}}
				onPaste={(event) => {
					const pasted = event.clipboardData
						.getData("text")
						.replace(NON_DIGITS, "");
					if (!pasted) return;
					event.preventDefault();
					const input = event.currentTarget;
					const start = input.selectionStart ?? cleanValue.length;
					const end = input.selectionEnd ?? start;
					// Full code replaces everything; partial paste inserts at the native selection.
					const next =
						pasted.length >= length
							? pasted.slice(0, length)
							: (
									cleanValue.slice(0, start) +
									pasted +
									cleanValue.slice(end)
								).slice(0, length);
					updateValue(next, invalid && pasted.length >= length);
					const pos =
						pasted.length >= length
							? length
							: Math.min(start + pasted.length, length);
					requestAnimationFrame(() => {
						input.setSelectionRange(pos, pos);
					});
					setSelection([pos, pos]);
				}}
				className="absolute inset-0 z-10 size-full cursor-text text-base opacity-0 disabled:cursor-not-allowed"
			/>
			{Array.from({ length }, (_, index) => {
				const char = cleanValue[index] ?? "";
				const isSlotActive =
					focused &&
					!disabled &&
					(hasRange
						? index >= selStart && index < selEnd
						: index === activeIndex);
				return (
					<div
						key={index}
						aria-hidden="true"
						data-slot="input-otp-slot"
						data-active={isSlotActive || undefined}
						data-invalid={invalid || undefined}
						className={cn(
							"flex h-13 min-w-0 flex-1 items-center justify-center rounded-(--field-radius) border bg-white text-h20 font-medium text-foreground tabular-nums transition-[color,border-color,box-shadow] select-none dark:bg-input/30",
							invalid
								? cn(
										"border-(--field-invalid-border,var(--destructive)) ring-3 ring-[color:var(--field-invalid-ring,color-mix(in_oklab,var(--destructive)_20%,transparent))] dark:ring-[color:var(--field-invalid-ring,color-mix(in_oklab,var(--destructive)_40%,transparent))]",
										isSlotActive && "outline-2 outline-offset-1 outline-ring"
									)
								: isSlotActive
									? "border-ring ring-3 ring-[color:var(--field-ring,color-mix(in_oklab,var(--ring)_50%,transparent))]"
									: "border-input",
							disabled && "opacity-(--control-disabled-opacity,0.5)"
						)}
					>
						{char ||
							(isSlotActive && !hasRange ? (
								<span className="h-5 w-px animate-pulse bg-foreground motion-reduce:animate-none" />
							) : null)}
					</div>
				);
			})}
		</div>
	);
}

export { InputOTP, type InputOTPProps };
