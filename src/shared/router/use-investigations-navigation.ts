import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { InvestigationsRouteNavigation } from "@zenml/shared-kitaru/modules/investigations";
import {
	LinkToInvestigation,
	LinkToInvestigationReview,
} from "./investigations-route-adapter";

/**
 * Finishing a walk and leaving a summary are moves the screen makes, not links
 * the reader clicks, so they need the router rather than a component. Kept out
 * of the adapter because a file that exports both components and a hook is a
 * file fast refresh gives up on.
 */
export function useInvestigationsNavigation(): InvestigationsRouteNavigation {
	const navigate = useNavigate();

	return useMemo(
		() => ({
			LinkToInvestigation,
			LinkToInvestigationReview,
			goToInvestigationSummary: ({ agentId, investigationId }) => {
				void navigate({
					to: "/agents/$agentId/investigations/$investigationId/summary",
					params: { agentId, investigationId },
				});
			},
			goToInvestigations: ({ agentId }) => {
				void navigate({
					to: "/agents/$agentId/investigations",
					params: { agentId },
				});
			},
		}),
		[navigate]
	);
}
