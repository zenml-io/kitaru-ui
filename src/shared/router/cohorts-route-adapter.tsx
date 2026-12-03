import { Link } from "@tanstack/react-router";
import type { CohortLinkProps } from "@zenml/shared-kitaru/modules/cohorts";

/** This host's half of the cohorts route contract. */
export function LinkToCohort({
	agentId,
	cohortId,
	className,
	children,
}: CohortLinkProps) {
	return (
		<Link
			to="/agents/$agentId/cohorts/$cohortId/$tab"
			params={{ agentId, cohortId, tab: "sessions" }}
			className={className}
		>
			{children}
		</Link>
	);
}
