import { Link } from "@tanstack/react-router";
import type { EvaluatorLinkProps } from "@zenml/shared-kitaru/modules/evaluators";

/** This host's half of the evaluators route contract. */
export function LinkToEvaluator({
	evaluatorId,
	className,
	children,
}: EvaluatorLinkProps) {
	return (
		<Link
			to="/evaluators/$evaluatorId"
			params={{ evaluatorId }}
			className={className}
		>
			{children}
		</Link>
	);
}
