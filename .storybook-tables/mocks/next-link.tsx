// next/link for the table review Storybook: a plain anchor, no router
import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";

type Href = string | { pathname?: string; query?: Record<string, unknown> };

export default function Link({
	href,
	prefetch: _prefetch,
	replace: _replace,
	scroll: _scroll,
	ref,
	children,
	...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
	href: Href;
	prefetch?: boolean | null;
	replace?: boolean;
	scroll?: boolean;
	ref?: Ref<HTMLAnchorElement>;
	children?: ReactNode;
}) {
	return (
		<a
			ref={ref}
			href={typeof href === "string" ? href : (href.pathname ?? "#")}
			onClick={(event) => event.preventDefault()}
			{...props}
		>
			{children}
		</a>
	);
}
