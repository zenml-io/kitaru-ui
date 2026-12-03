import { CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";
import { Input } from "@zenml/hashi/primitives/input";
import { useCopy } from "@zenml/hashi/hooks/use-copy";

type SecretRevealProps = {
	/** The sentence above the value, such as which secret to copy. */
	message: string;
	/** The secret, shown once. */
	value: string;
};

/** A band that shows a new token or key once, with a copy button. */
export function SecretReveal({ message, value }: SecretRevealProps) {
	const { copied, copy } = useCopy();

	return (
		<div
			data-slot="secret-reveal"
			className="flex flex-col gap-2.5 border-b border-primary-muted bg-primary-wash px-5 py-4"
		>
			<p className="text-body text-foreground">{message}</p>
			<div className="flex items-center gap-2">
				<Input
					readOnly
					value={value}
					aria-label="Secret value"
					onFocus={(event) => event.currentTarget.select()}
					className="h-9 flex-1 font-mono"
				/>
				<Button
					type="button"
					variant="outline"
					className="h-9"
					onClick={() => copy(value, { delay: 1500 })}
				>
					{copied ? (
						<CheckIcon className="size-3.5" />
					) : (
						<CopyIcon className="size-3.5" />
					)}
					{copied ? "Copied" : "Copy"}
				</Button>
			</div>
		</div>
	);
}
