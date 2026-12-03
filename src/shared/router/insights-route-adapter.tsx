import { Link } from "@tanstack/react-router";
import type { InsightLinkProps } from "@zenml/shared-kitaru/modules/insights";

/** This host's half of the insights route contract. */
export function LinkToInsight({
	agentId,
	insightId,
	...props
}: InsightLinkProps) {
	return (
		<Link
			to="/agents/$agentId/insights/$insightId"
			params={{ agentId, insightId }}
			{...props}
		/>
	);
}
