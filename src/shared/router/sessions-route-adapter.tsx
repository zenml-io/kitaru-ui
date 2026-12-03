import { Link } from "@tanstack/react-router";
import type { AgentLinkProps } from "@zenml/shared-kitaru/modules/agents";
import { agentTabPaths } from "./agent-tab-navigation";
import type {
	SessionComparisonLinkProps,
	SessionLinkProps,
} from "@zenml/shared-kitaru/modules/sessions";

/**
 * This host's half of the sessions route contract. The shared module names
 * destinations; the URLs that reach them are decided here, which is what lets
 * Pro serve the same screens under its workspace-prefixed routes.
 */
export function LinkToSession({
	sessionId,
	tab,
	children,
	...props
}: SessionLinkProps) {
	return (
		<Link
			to="/sessions/$sessionId"
			params={{ sessionId }}
			search={tab ? { tab } : undefined}
			{...props}
		>
			{children}
		</Link>
	);
}

export function LinkToSessionComparison({
	leftId,
	rightId,
	className,
	children,
}: SessionComparisonLinkProps) {
	return (
		<Link
			to="/sessions/compare"
			search={{ left: leftId, right: rightId }}
			className={className}
		>
			{children}
		</Link>
	);
}

export function LinkToAgent({
	agentId,
	tab = "sessions",
	versionId,
	className,
	children,
}: AgentLinkProps) {
	if (tab === "sessions" && versionId) {
		return (
			<Link
				to="/agents/$agentId/sessions"
				params={{ agentId }}
				search={{ version: versionId }}
				className={className}
			>
				{children}
			</Link>
		);
	}
	return (
		<Link to={agentTabPaths[tab]} params={{ agentId }} className={className}>
			{children}
		</Link>
	);
}
