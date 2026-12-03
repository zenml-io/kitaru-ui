import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { Button } from "@zenml/hashi/primitives/button";
import { Link, useParams } from "@tanstack/react-router";

export function InvestigationNotFound() {
	const { agentId } = useParams({ strict: false });
	return (
		<DetailNotFound
			resource="investigation"
			back={
				agentId ? (
					<Button
						variant="outline"
						size="sm"
						render={
							<Link to="/agents/$agentId/investigations" params={{ agentId }} />
						}
					>
						Back to investigations
					</Button>
				) : (
					<Button variant="outline" size="sm" render={<Link to="/agents" />}>
						Back to agents
					</Button>
				)
			}
		/>
	);
}
