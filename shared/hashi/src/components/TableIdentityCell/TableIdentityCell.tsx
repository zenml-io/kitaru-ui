import type { ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";

import { CopyButton } from "@zenml/hashi/components/CopyButton";
import { cn } from "@zenml/hashi/lib/utils";

interface TableIdentityCellProps {
	/** Leading visual slot — any element (status icon, Avatar, ColorDot). shrink-0. */
	media?: ReactNode;
	/** Primary line content (truncated). */
	title: ReactNode;
	/** Base UI render-prop polymorphism for the element wrapping the title —
	 *  e.g. render={<Link to={href} />}. Defaults to a <span>. */
	render?: useRender.ComponentProps<"span">["render"];
	/** Hover-revealed copy button after the title. */
	titleCopyText?: string;
	/** Inline trailing items beside the title (badges, version pill). */
	meta?: ReactNode;
	/** Secondary line (mono, muted). Omit for single-line cells. */
	subtitle?: ReactNode;
	/** Hover-revealed copy button after the subtitle. */
	subtitleCopyText?: string;
	/** Sans text after the id on the secondary line (a description, a schedule). */
	subtitleMeta?: ReactNode;
	className?: string;
}

function IdentityCopy({ text, label }: { text: string; label: string }) {
	return (
		// The wrapper keeps the press from reaching the row; the button sits
		// above a row's stretched link
		<span className="contents" onClick={(event) => event.stopPropagation()}>
			<CopyButton
				text={text}
				label={label}
				copiedLabel="Copied"
				variant="ghost"
				size="icon-xs"
				className="pointer-events-auto relative z-10 size-(--identity-copy-size) transition-opacity group-hover/identity:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100 [&_svg]:size-(--identity-copy-icon) [@media(hover:hover)]:opacity-0 [tr:hover_&]:opacity-100"
			/>
		</span>
	);
}

function TableIdentityCell({
	media,
	title,
	render,
	titleCopyText,
	meta,
	subtitle,
	subtitleCopyText,
	subtitleMeta,
	className,
}: TableIdentityCellProps) {
	const titleElement = useRender({
		render: render ?? <span />,
		props: mergeProps<"span">(
			{ className: "truncate text-sm font-medium text-foreground" },
			{ children: title }
		),
	});

	const hasSubtitleMeta = subtitleMeta != null && subtitleMeta !== false;

	return (
		<div
			className={cn(
				"group/identity flex min-w-0 items-center gap-2.5",
				className
			)}
		>
			{media != null && <div className="shrink-0">{media}</div>}
			<div className="flex min-w-0 flex-col">
				<div className="flex min-w-0 items-center gap-1.5">
					{titleElement}
					{meta}
					{titleCopyText != null && (
						<IdentityCopy text={titleCopyText} label="Copy name" />
					)}
				</div>
				{(subtitle != null || hasSubtitleMeta) && (
					<div className="flex min-w-0 items-center gap-1.5">
						{subtitle != null && (
							<span
								className={cn(
									"truncate font-mono text-(length:--identity-subtitle-size) leading-(--identity-subtitle-leading) text-muted-foreground",
									hasSubtitleMeta && "shrink-0"
								)}
							>
								{subtitle}
							</span>
						)}
						{subtitleCopyText != null && (
							<IdentityCopy text={subtitleCopyText} label="Copy id" />
						)}
						{hasSubtitleMeta && (
							<span className="min-w-0 truncate text-label text-muted-foreground">
								{subtitleMeta}
							</span>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

export { TableIdentityCell };
export type { TableIdentityCellProps };
