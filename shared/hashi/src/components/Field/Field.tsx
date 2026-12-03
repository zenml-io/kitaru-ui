import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

/** Spread on the control to tie it to the field's error or helper copy. */
export type FieldControlProps = {
	"aria-invalid": true | undefined;
	"aria-describedby": string | undefined;
};

interface FieldOwnProps {
	label: ReactNode;
	help?: ReactNode;
	/** A validation message; shown under the control in place of `help`. */
	error?: string;
	/**
	 * Receives the unique id used by this field's label, and the control's
	 * `aria-invalid` and `aria-describedby`.
	 */
	children: (id: string, control: FieldControlProps) => ReactNode;
	className?: string;
}

export type FieldProps = FieldOwnProps &
	Omit<ComponentProps<"div">, keyof FieldOwnProps | "children">;

/** A label, caller-provided control and optional helper copy or error. */
export function Field({
	label,
	help,
	error,
	children,
	className,
	...props
}: FieldProps) {
	const id = useId();
	const errorId = `${id}-error`;
	const helpId = `${id}-help`;
	return (
		<div
			{...props}
			data-slot="field"
			className={cn("flex min-w-0 flex-col gap-1.5", className)}
		>
			<label
				htmlFor={id}
				className="text-label font-medium text-secondary-foreground"
			>
				{label}
			</label>
			{children(id, {
				"aria-invalid": error ? true : undefined,
				"aria-describedby": error ? errorId : help ? helpId : undefined,
			})}
			{error ? (
				<p
					id={errorId}
					role="alert"
					className="text-label text-destructive-text"
				>
					{error}
				</p>
			) : (
				help && (
					<p id={helpId} className="text-label text-tertiary-foreground">
						{help}
					</p>
				)
			)}
		</div>
	);
}
