import { Link } from "@tanstack/react-router";
import type { InvestigationLinkProps } from "@zenml/shared-kitaru/modules/investigations";

/** This host's half of the investigations route contract. */
export function LinkToInvestigation({
	agentId,
	investigationId,
	...props
}: InvestigationLinkProps) {
	return (
		<Link
			to="/agents/$agentId/investigations/$investigationId"
			params={{ agentId, investigationId }}
			{...props}
		/>
	);
}

export function LinkToInvestigationReview({
	agentId,
	investigationId,
	...props
}: InvestigationLinkProps) {
	return (
		<Link
			to="/agents/$agentId/investigations/$investigationId/review"
			params={{ agentId, investigationId }}
			{...props}
		/>
	);
}
