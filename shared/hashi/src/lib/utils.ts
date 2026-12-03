import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge only knows Tailwind's default font sizes. Without the type
// roles, `text-label` reads as a color and gets dropped next to `text-foreground`.
// `font-property-value` would otherwise land in the font-family group and drop `font-mono`.
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: [
				"micro",
				"label",
				"value",
				"eyebrow",
				"cell-lead",
				"body",
				"title",
				"h20",
				"h24",
			],
			"font-weight": ["property-value"],
		},
	},
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
