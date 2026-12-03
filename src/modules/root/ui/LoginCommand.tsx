import { CopyCommand } from "@zenml/shared-kitaru/ui/CopyCommand";

export function LoginCommand({ url }: { url: string }) {
	const command = `kitaru login ${url}`;

	return (
		<CopyCommand
			code={command}
			className="hidden w-full max-w-3xs items-center gap-1 rounded-lg border border-border bg-muted/30 px-3 py-1.5 !text-xs text-muted-foreground sm:flex"
		/>
	);
}
