import {
	agentTabLabels,
	type AgentTab,
} from "@zenml/shared-kitaru/modules/agents";
import type { Crumb } from "@/modules/root/domain/breadcrumb";
import { agentTabPaths } from "@/shared/router/agent-tab-navigation";

/**
 * The crumb a page below an agent tab puts before its own. The agent's tab
 * trail ends at the agent, so a tab joins the trail only below it.
 */
export function agentTabCrumb(agentId: string, tab: AgentTab): Crumb {
	return {
		label: agentTabLabels[tab],
		link: { to: agentTabPaths[tab], params: { agentId } },
	};
}
