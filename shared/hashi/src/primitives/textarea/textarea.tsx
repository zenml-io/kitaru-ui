import * as React from "react";

import { cn } from "../../lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(
				"border-input placeholder:text-muted-foreground focus-visible:border-ring disabled:bg-input/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 flex [field-sizing:var(--field-sizing-textarea)] min-h-16 w-full rounded-(--field-radius-textarea) border bg-transparent bg-white px-(--field-px-textarea) py-2 text-(length:--field-text) leading-(--field-leading) transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[color:var(--field-ring,color-mix(in_oklab,var(--ring)_50%,transparent))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3 md:text-(length:--field-text-md) md:leading-(--field-leading-md)",
				className
			)}
			{...props}
		/>
	);
}

export { Textarea };
