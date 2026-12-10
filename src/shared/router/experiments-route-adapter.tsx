import { Link } from "@tanstack/react-router";
import type { EvaluatorLinkProps } from "@zenml/shared-kitaru/modules/evaluators";
import type {
	CompareExperimentRunsLinkProps,
	ExperimentLinkProps,
	NewExperimentLinkProps,
	RunExperimentLinkProps,
} from "@zenml/shared-kitaru/modules/experiments";

/** This host's half of the experiments route contract. */
export function LinkToExperiment({
	experimentId,
	runNumber,
	view,
	className,
	children,
	...linkProps
}: ExperimentLinkProps) {
	return (
		<Link
			{...linkProps}
			to="/experiments/$experimentId"
			params={{ experimentId }}
			search={{
				run: runNumber,
				tab: view === "sessions" || view === "insights" ? view : undefined,
			}}
			className={className}
		>
			{children}
		</Link>
	);
}

export function LinkToCompareExperimentRuns({
	experimentId,
	candidateRunNumber,
	baselineRunNumber,
	className,
	children,
}: CompareExperimentRunsLinkProps) {
	return (
		<Link
			to="/experiments/$experimentId/compare"
			params={{ experimentId }}
			search={{ a: candidateRunNumber, b: baselineRunNumber }}
			className={className}
		>
			{children}
		</Link>
	);
}

export function LinkToRunExperiment({
	experimentId,
	className,
	children,
}: RunExperimentLinkProps) {
	return (
		<Link
			to="/experiments/$experimentId/run"
			params={{ experimentId }}
			className={className}
		>
			{children}
		</Link>
	);
}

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

export function LinkToNewExperiment({
	agentId,
	cohortId,
	className,
	children,
}: NewExperimentLinkProps) {
	return (
		<Link
			to="/agents/$agentId/experiments/new"
			params={{ agentId }}
			search={cohortId ? { cohort: cohortId } : {}}
			className={className}
		>
			{children}
		</Link>
	);
}
