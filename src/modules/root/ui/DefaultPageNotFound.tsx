import { Button } from "@zenml/hashi/primitives/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@zenml/hashi/primitives/empty";
import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

export function DefaultPageNotFound() {
	return (
		<Empty>
			<EmptyHeader className="max-w-md">
				<EmptyMedia>
					<span className="font-mono text-8xl font-bold text-muted-foreground/30">
						404
					</span>
				</EmptyMedia>
				<EmptyTitle>Page not found</EmptyTitle>
				<EmptyDescription>
					The page you're looking for doesn't exist or the URL may have changed.
					Check the address, or head back to the app.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Button className="min-w-44" render={<Link to="/" />}>
					<ChevronLeft />
					Back to Kitaru
				</Button>

				<code className="rounded-md bg-muted/50 px-3 py-1.5 font-mono text-xs text-muted-foreground/60">
					GET {window.location.pathname}
				</code>
			</EmptyContent>
		</Empty>
	);
}
