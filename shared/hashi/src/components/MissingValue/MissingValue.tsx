import { cn } from "@zenml/hashi/lib/utils";

/** A table cell with nothing to show: a faint dash. */
function MissingValue({ className }: { className?: string }) {
	return <span className={cn("text-faint-foreground", className)}>—</span>;
}

export { MissingValue };
