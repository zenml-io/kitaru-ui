import {
	useId,
	type ComponentProps,
	type ReactElement,
	type ReactNode,
} from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@zenml/hashi/lib/utils";

export interface SectionHeadProps extends Omit<ComponentProps<"div">, "title"> {
	title: ReactNode;
	/** A count beside the title, e.g. how many chats need you */
	count?: number;
	/** A link at the end: "All", "All bots" */
	action?: ReactNode;
	/** The heading level; the head is a 32 px row either way */
	as?: "h2" | "h3";
}

/** The head of an overview section (Paper 02 H1): title, an optional count and a link at the end. */
export function SectionHead({
	title,
	count,
	action,
	as: Heading = "h2",
	className,
	id,
	...props
}: SectionHeadProps) {
	const fallbackId = useId();
	return (
		<div
			{...props}
			data-slot="section-head"
			className={cn("flex h-8 shrink-0 items-center gap-2", className)}
		>
			<Heading
				id={id ?? fallbackId}
				className="text-title font-medium text-foreground"
			>
				{title}
			</Heading>
			{count !== undefined && (
				<span
					data-slot="section-head-count"
					className="flex h-5.5 items-center rounded-full bg-muted px-2 font-mono text-label font-medium text-muted-foreground-text tabular-nums"
				>
					{count}
				</span>
			)}
			{action && <div className="ml-auto shrink-0 text-body">{action}</div>}
		</div>
	);
}

/** The link at a section head's end, in the primary text color */
export function SectionHeadLink({
	className,
	render,
	...props
}: ComponentProps<"button"> & {
	/** Draws it as a link (`<Link href=… />`) instead of a button. */
	render?: ReactElement;
}) {
	return useRender({
		render: render ?? <button type="button" />,
		props: {
			...props,
			"data-slot": "section-head-link",
			className: cn(
				"text-primary-text focus-visible:outline-ring cursor-pointer rounded-(--control-radius) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
				className
			),
		},
	});
}
