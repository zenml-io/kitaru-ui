import { Fragment, type ComponentProps, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

type InlineCodeOwnProps = {
	children: ReactNode;
	className?: string;
};

type InlineCodeProps = InlineCodeOwnProps &
	Omit<ComponentProps<"code">, keyof InlineCodeOwnProps>;

/** A code chip for identifiers inside prose, such as a tool or file name. */
export function InlineCode({ children, className, ...props }: InlineCodeProps) {
	return (
		<code
			{...props}
			data-slot="inline-code"
			className={cn(
				"border-border bg-muted text-value text-foreground inline-block rounded-sm border px-1 py-0.5 font-mono",
				className
			)}
		>
			{children}
		</code>
	);
}

/** Renders backtick-delimited code as chips, including an unmatched final span. */
export function CodeText({
	text,
	chipClassName,
}: {
	text: string;
	chipClassName?: string;
}) {
	return (
		<>
			{text.split("`").map((part, index) =>
				index % 2 === 1 ? (
					<InlineCode key={index} className={chipClassName}>
						{part}
					</InlineCode>
				) : (
					<Fragment key={index}>{part}</Fragment>
				)
			)}
		</>
	);
}
