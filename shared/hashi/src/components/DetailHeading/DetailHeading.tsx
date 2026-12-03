import { CopyButton } from "@zenml/hashi/components/CopyButton";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * A frameless detail screen's title: the resource's icon and mono name, then whatever sits beside it.
 * `media` replaces the icon with the same mark the resource's list row shows, such as a logo, at 20px.
 * `copyName` adds the button a prototype drawer's title has; page titles go without it.
 */
export function DetailHeading({
	icon: Icon,
	media,
	name,
	copyName = false,
	children,
}: (
	| { icon: LucideIcon; media?: never }
	| { media: ReactNode; icon?: never }
) & {
	name: string;
	copyName?: boolean;
	children?: ReactNode;
}) {
	return (
		<div className="flex min-w-0 items-center gap-2">
			{Icon ? (
				<Icon
					aria-hidden
					size={20}
					className="shrink-0 text-tertiary-foreground"
				/>
			) : (
				media
			)}
			<h1
				className="min-w-0 truncate font-mono text-h20 font-medium text-foreground"
				title={name}
			>
				{name}
			</h1>
			{copyName && <CopyButton text={name} label="Copy name" />}
			{children}
		</div>
	);
}
