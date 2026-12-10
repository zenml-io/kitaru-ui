import type { ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";

import { cn } from "@zenml/hashi/lib/utils";

interface TableReferenceProps {
	/** The referenced object's icon, as its own list or rail draws it. */
	icon?: ReactNode;
	/** The object's name. */
	children: string;
	/** Makes it a link, e.g. `render={<Link to={href} />}`. Defaults to a plain <span>. */
	render?: useRender.ComponentProps<"span">["render"];
	className?: string;
}

/** The link's own classes, for a host link that wraps the reference instead of rendering it. */
const tableReferenceLinkClass =
	"pointer-events-auto relative z-10 inline-flex max-w-full min-w-0 rounded-sm underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring";

/**
 * A cell that names another object: its icon, then its name in the cell's own
 * type, truncating. With `render` it links to that object and sits above the
 * row's own link.
 */
function TableReference({
	icon,
	children,
	render,
	className,
}: TableReferenceProps) {
	return useRender({
		render: render ?? <span />,
		props: mergeProps<"span">(
			{
				className: cn(
					"inline-flex max-w-full min-w-0 items-center gap-1.5 overflow-hidden align-middle text-foreground [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:text-tertiary-foreground",
					render && tableReferenceLinkClass,
					className
				),
			},
			{
				children: (
					<>
						{icon}
						<span className="truncate" title={children}>
							{children}
						</span>
					</>
				),
			}
		),
	});
}

export { TableReference, tableReferenceLinkClass };
export type { TableReferenceProps };
