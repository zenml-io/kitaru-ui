import { useCallback, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import type { DetailTabLinkProps } from "@zenml/hashi/components/DetailFrame";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import {
	AgentDetailLayout,
	type AgentTab,
} from "@zenml/shared-kitaru/modules/agents";
import { agentTabPaths } from "@/shared/router/agent-tab-navigation";

const agentRoute = "/_private/_navbar/agents/$agentId";

/**
 * A link to one of the open agent's tabs. Module-level, so the frame's tab
 * links keep their identity across renders; the tab trigger's role, state and
 * class arrive in `props`.
 */
function AgentTabLink({ tab, ...props }: DetailTabLinkProps<AgentTab>) {
	const { agentId } = useParams({ from: agentRoute });
	return <Link to={agentTabPaths[tab]} params={{ agentId }} {...props} />;
}

/** The agent frame around one of its tab routes. */
export function AgentTabFrame({
	tab,
	actions,
	children,
}: {
	tab: AgentTab;
	/** The tab's actions at the tab row's end. */
	actions?: ReactNode;
	children: ReactNode;
}) {
	const { agentId } = useParams({ from: agentRoute });
	const navigate = useNavigate();
	const goToAgents = useCallback(
		() => void navigate({ to: "/agents" }),
		[navigate]
	);

	return (
		<AgentDetailLayout
			agentId={agentId}
			tab={tab}
			LinkToTab={AgentTabLink}
			onDeleted={goToAgents}
			onPageHeaderChange={useSetPageHeader()}
			actions={actions}
		>
			{children}
		</AgentDetailLayout>
	);
}
