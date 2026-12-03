import { cn } from "@zenml/hashi/lib/utils";

export interface CommandCardProps {
	command: string;
	/** When it ran, already formatted, e.g. "09:01" */
	time: string;
	cwd?: string | null;
	output?: string;
	className?: string;
}

/** A command the agent ran in its sandbox: when and where, the command, then what it printed (Paper 07 B1) */
export function CommandCard({
	command,
	time,
	cwd,
	output,
	className,
}: CommandCardProps) {
	return (
		<article
			data-slot="command-card"
			aria-label={command}
			className={cn(
				"border-border bg-card flex flex-col gap-2 rounded-lg border p-3 font-mono",
				className
			)}
		>
			<p className="text-label whitespace-pre-wrap text-tertiary-foreground">
				{cwd ? `${time}  ${cwd}` : time}
			</p>
			<code className="text-label wrap-anywhere text-foreground">
				{command}
			</code>
			{output && (
				<pre
					tabIndex={0}
					className="max-h-60 overflow-auto rounded-sm bg-muted px-3 py-2 text-label whitespace-pre-wrap text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
				>
					{output}
				</pre>
			)}
		</article>
	);
}
