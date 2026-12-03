import { ArrowRight, CircleCheck } from "lucide-react";
import { Button } from "@zenml/hashi/primitives/button";

type Props = {
	/** Seconds left before the page opens home on its own */
	countdown: number;
	onContinue: () => void;
};

export function DeviceAuthorizedState({ countdown, onContinue }: Props) {
	return (
		<div role="status" className="flex flex-col items-center gap-6 text-center">
			<CircleCheck
				aria-hidden
				className="size-12 text-success-text"
				strokeWidth={1.5}
			/>
			<div className="flex flex-col items-center gap-1">
				<h1 className="text-h20 text-balance text-foreground">
					Device verified
				</h1>
				<p className="text-body text-pretty text-muted-foreground-text">
					You can close this screen and return to your CLI, or continue to the
					Kitaru UI.
				</p>
			</div>
			<p className="text-label text-muted-foreground-text">
				Redirecting in {countdown} second{countdown === 1 ? "" : "s"}…
			</p>
			<Button type="button" size="lg" onClick={onContinue} className="w-full">
				Continue to home
				<ArrowRight className="size-4" />
			</Button>
		</div>
	);
}
