import type { ReactElement, ReactNode } from "react";
import {
	ChevronDownIcon,
	ListFilterIcon,
	SlidersHorizontalIcon,
} from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";
import { cn } from "@zenml/hashi/lib/utils";

type ControlElement = ReactElement<Record<string, unknown>>;

/** The toolbar's built-in controls, as `renderControl` names them. */
export type TableToolbarControl = "view" | "filter" | "display" | "primary";

export interface TableToolbarProps {
	view: string;
	viewLabel?: string;
	onView?: () => void;
	/** The view has unsaved changes; draws a dot after its name. */
	modified?: boolean;
	onFilter?: () => void;
	onDisplay?: () => void;
	primary?: { label: string; icon: ReactNode; onClick?: () => void };
	/** Extra controls immediately after Filter. */
	children?: ReactNode;
	/** Wraps each built-in control, so a caller can put a tooltip around it.
	 * The element is rendered unchanged when omitted. */
	renderControl?: (
		control: TableToolbarControl,
		element: ControlElement
	) => ReactNode;
}

/** The prototype's bordered toolbar controls, without a press transform. */
const outline =
	"h-7 px-2 text-body transition-colors duration-(--motion-feedback) active:scale-100 has-[>svg]:px-2 dark:bg-transparent";

export function TableToolbar({
	view,
	viewLabel = "View",
	onView,
	modified = false,
	onFilter,
	onDisplay,
	primary,
	children,
	renderControl,
}: TableToolbarProps) {
	const control = (name: TableToolbarControl, element: ControlElement) =>
		renderControl ? renderControl(name, element) : element;
	return (
		<div
			data-slot="table-toolbar"
			className="@container flex h-13 shrink-0 items-center gap-2 border-b border-muted px-5"
		>
			{control(
				"view",
				<button
					type="button"
					onClick={onView}
					className="flex h-7 min-w-0 items-center gap-1.5 rounded-sm bg-muted px-2 text-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
				>
					<span className="text-muted-foreground">{viewLabel}</span>
					<span className="truncate font-medium text-foreground">{view}</span>
					{modified && (
						<>
							<span
								aria-hidden
								className="size-1.5 shrink-0 rounded-full bg-warning"
							/>
							<span className="sr-only">(unsaved changes)</span>
						</>
					)}
					<ChevronDownIcon
						aria-hidden
						className="size-3 shrink-0 text-muted-foreground"
					/>
				</button>
			)}
			<span aria-hidden className="h-4 w-px shrink-0 bg-border" />
			{control(
				"filter",
				<Button
					type="button"
					variant="outline"
					size="sm"
					className={outline}
					onClick={onFilter}
				>
					<ListFilterIcon aria-hidden className="size-3.5" />
					Filter
				</Button>
			)}
			{children}
			<span className="flex-1" />
			{control(
				"display",
				<Button
					type="button"
					variant="outline"
					size="sm"
					className={cn(outline, "@max-xl:hidden")}
					onClick={onDisplay}
				>
					<SlidersHorizontalIcon aria-hidden className="size-3.5" />
					Display
				</Button>
			)}
			{primary &&
				control(
					"primary",
					<Button
						type="button"
						size="sm"
						className="h-7 text-body"
						aria-label={primary.label}
						onClick={primary.onClick}
					>
						{primary.icon}
						<span className="@max-md:hidden">{primary.label}</span>
					</Button>
				)}
		</div>
	);
}
