import type { AgentTab } from "@zenml/shared-kitaru/modules/agents";

/** Each agent tab owns a route, so cohorts can nest their detail pages. */
export const agentTabPaths = {
	sessions: "/agents/$agentId/sessions",
	insights: "/agents/$agentId/insights",
	investigations: "/agents/$agentId/investigations",
	cohorts: "/agents/$agentId/cohorts",
	experiments: "/agents/$agentId/experiments",
} as const satisfies Record<AgentTab, string>;
