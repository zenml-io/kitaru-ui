import * as React from "react";

import { roll } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

/** The first run of digits, so "$992 exposed" and "Session 3 of 8" compare by their number */
function leadingNumber(text: string): number {
	const match = /\d+/.exec(text);
	return match ? Number(match[0]) : Number.NaN;
}

type Roll = { from: string; down: boolean; shifted: boolean };

/** Reads the start transform, so the transition runs from it even if the shift lands before the next paint */
function readStart(element: HTMLSpanElement | null) {
	if (element) void getComputedStyle(element).transform;
}

export type RollingNumberProps = Omit<
	React.ComponentProps<"span">,
	"children"
> & {
	/** The full text, for example "$928" or "Session 3 of 8" */
	value: string;
};

/**
 * Odometer text: each changed character rolls up one em, or down when the
 * leading number falls, over `dur.roll` on `ease.roll`. Unchanged characters
 * stay still. Screen readers get the full value once; the rolling glyphs are
 * hidden from them. Under reduced motion the new value shows at once.
 */
export function RollingNumber({
	value,
	className,
	...props
}: RollingNumberProps) {
	const previous = React.useRef(value);
	const [rolling, setRolling] = React.useState<Roll | null>(null);

	React.useEffect(() => {
		const from = previous.current;
		if (from === value) return;
		previous.current = value;
		setRolling({
			from,
			down: leadingNumber(value) < leadingNumber(from),
			shifted: false,
		});
		// Clears the old glyphs a little after the roll lands, as the source does
		const done = setTimeout(() => setRolling(null), roll.cleanupMs);
		return () => clearTimeout(done);
	}, [value]);

	// Shift only once the start position is committed. The source schedules the
	// shift two frames after setting the start, but React can commit both in one
	// render, and then nothing rolls.
	React.useLayoutEffect(() => {
		if (!rolling || rolling.shifted) return;
		const frame = requestAnimationFrame(() =>
			setRolling((current) => (current ? { ...current, shifted: true } : null))
		);
		return () => cancelAnimationFrame(frame);
	}, [rolling]);

	return (
		<span
			data-slot="rolling-number"
			className={cn("tabular-nums", className)}
			{...props}
		>
			<span className="sr-only">{value}</span>
			{Array.from(value, (char, index) => {
				const old = rolling?.from[index] ?? "";
				if (!rolling || old === char) {
					return (
						<span key={`${index}-${char}`} aria-hidden>
							{char}
						</span>
					);
				}
				const [top, bottom] = rolling.down ? [char, old] : [old, char];
				const rest = rolling.down ? "0" : "-1em";
				const start = rolling.down ? "-1em" : "0";
				return (
					<span
						key={`${index}-${old}-${char}`}
						aria-hidden
						className="relative inline-block h-[1em] overflow-hidden align-[-0.05em] leading-[1em]"
					>
						<span
							ref={rolling.shifted ? undefined : readStart}
							data-slot="rolling-number-digit"
							className="flex flex-col transition-transform duration-(--motion-roll) ease-roll motion-reduce:transition-none"
							style={{
								transform: `translateY(${rolling.shifted ? rest : start})`,
							}}
						>
							<span className="h-[1em]">{top}</span>
							<span className="h-[1em]">{bottom}</span>
						</span>
					</span>
				);
			})}
		</span>
	);
}
