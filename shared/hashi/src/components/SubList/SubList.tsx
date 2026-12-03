import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { ChevronDownIcon, PlusIcon, XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

export interface SubListProps {
	label: string;
	/** Sits at the head's end; usually a `SubListAddButton`. */
	action?: ReactNode;
	/** Shown in place of the list when there are no rows. */
	empty?: ReactNode;
	/** `SubListRow` elements. */
	children?: ReactNode;
	className?: string;
}

/** A labeled list inside a drawer or form, with an add action at the head. */
export function SubList({
	label,
	action,
	empty,
	children,
	className,
}: SubListProps) {
	const labelId = useId();
	return (
		<section
			data-slot="sub-list"
			aria-labelledby={labelId}
			className={cn("flex flex-col gap-2", className)}
		>
			<div className="flex items-center gap-2">
				<h3
					id={labelId}
					className="grow text-label font-medium text-muted-foreground"
				>
					{label}
				</h3>
				{action}
			</div>
			{empty ?? <ul className="rounded-lg border border-border">{children}</ul>}
		</section>
	);
}

/** The outline add button a `SubList` head carries. */
export function SubListAddButton({
	children,
	...props
}: Omit<ComponentProps<typeof Button>, "variant" | "size">) {
	return (
		<Button type="button" variant="outline" size="sm" {...props}>
			<PlusIcon aria-hidden className="size-3.5 text-keycap" />
			{children}
		</Button>
	);
}

export interface SubListRowProps {
	leading?: ReactNode;
	/** The row label. Wrap in `<span className="font-mono">` for a scope or id. */
	children: ReactNode;
	/** A `SubListRemoveButton` or a `SubListValue`. */
	trailing?: ReactNode;
}

export function SubListRow({ leading, children, trailing }: SubListRowProps) {
	return (
		<li className="flex h-11 items-center gap-2.5 border-b border-muted px-3 last:border-b-0">
			{leading}
			<span className="min-w-0 grow truncate text-body text-foreground">
				{children}
			</span>
			{trailing}
		</li>
	);
}

/** The X that removes a row. */
export function SubListRemoveButton({
	label,
	onClick,
}: {
	label: string;
	onClick?: () => void;
}) {
	return (
		<IconButton
			label={label}
			onClick={onClick}
			icon={<XIcon aria-hidden className="size-3.5 text-tertiary-foreground" />}
		/>
	);
}

/** A select-like value at a row's end, such as a role. */
export function SubListValue({
	children,
	...props
}: Omit<ComponentProps<"button">, "type">) {
	return (
		<button
			type="button"
			{...props}
			className={cn(
				"text-body text-keycap focus-visible:outline-ring flex cursor-pointer items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2",
				props.className
			)}
		>
			{children}
			<ChevronDownIcon aria-hidden className="size-3" />
		</button>
	);
}
