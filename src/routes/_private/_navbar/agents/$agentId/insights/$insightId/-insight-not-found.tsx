import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { Button } from "@zenml/hashi/primitives/button";
import { Link, useParams } from "@tanstack/react-router";

export function InsightNotFound() {
	const { agentId } = useParams({ strict: false });
	return (
		<DetailNotFound
			resource="insight"
			back={
				agentId ? (
					<Button
						variant="outline"
						size="sm"
						render={
							<Link to="/agents/$agentId/insights" params={{ agentId }} />
						}
					>
						Back to insights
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
