import { CheckIcon, TriangleAlertIcon } from "lucide-react";
import { CopyValueRow } from "@zenml/shared-kitaru/ui/CopyValueRow";
import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import { DialogDescription } from "@zenml/hashi/primitives/dialog";

type ApiKeyCreatedProps = {
	plaintextKey: string;
	/** Copied at least once: the warning has done its job. */
	saved: boolean;
	onCopy: () => void;
	onDone: () => void;
};

/** Shortened, so the example on screen doesn't show the whole key twice. */
function exampleKey(key: string) {
	return `${key.slice(0, 8)}…${key.slice(-4)}`;
}

export function ApiKeyCreated({
	plaintextKey,
	saved,
	onCopy,
	onDone,
}: ApiKeyCreatedProps) {
	return (
		<div className="flex flex-col gap-4">
			<DialogDescription
				className={cn(
					"text-label flex items-start gap-2 rounded-md px-3 py-2.5 transition-colors duration-200",
					saved
						? "bg-primary-wash text-primary-text"
						: "bg-warning-muted text-warning-text"
				)}
			>
				{saved ? (
					<CheckIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
				) : (
					<TriangleAlertIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
				)}
				<span>
					{saved
						? "Copied. Keep it somewhere safe."
						: "This key can't be shown again. Copy it now and keep it private."}
				</span>
			</DialogDescription>
			<CopyValueRow value={plaintextKey} copyLabel="Copy" onCopy={onCopy} />
			<div className="flex flex-col gap-1.5">
				<span className="text-label text-muted-foreground">Example usage</span>
				<pre className="overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-label text-foreground">
					{`curl -H "Authorization: Bearer ${exampleKey(plaintextKey)}" $KITARU_SERVER_URL`}
				</pre>
			</div>
			<Button className="self-end" onClick={onDone}>
				Done
			</Button>
		</div>
	);
}
