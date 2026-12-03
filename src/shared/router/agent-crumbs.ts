import {
	agentTabLabels,
	type Agent,
	type AgentTab,
} from "@zenml/shared-kitaru/modules/agents";
import type { Crumb } from "@/modules/root/domain/breadcrumb";
import { agentTabPaths } from "./agent-tab-navigation";

/**
 * The trail down to one of an agent's tabs. Sessions and experiment runs are
 * addressed at the top level, so their URLs carry no agent — this puts the
 * owner they were browsed through back into the trail.
 */
export function agentTabCrumbs(agent: Agent, tab: AgentTab): Crumb[] {
	const params = { agentId: agent.id };

	return [
		{ label: "Agents", link: { to: "/agents" } },
		// An agent lands on its sessions tab, so that is where its crumb points.
		{
			label: agent.name,
			mono: true,
			link: { to: agentTabPaths.sessions, params },
		},
		{ label: agentTabLabels[tab], link: { to: agentTabPaths[tab], params } },
	];
}
