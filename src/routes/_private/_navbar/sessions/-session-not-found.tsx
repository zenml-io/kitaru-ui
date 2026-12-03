import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { Button } from "@zenml/hashi/primitives/button";
import { Link } from "@tanstack/react-router";

export function SessionNotFound() {
	return (
		<DetailNotFound
			resource="session"
			back={
				<Button variant="outline" size="sm" render={<Link to="/agents" />}>
					Back to agents
				</Button>
			}
		/>
	);
}
