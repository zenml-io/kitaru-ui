import { Link } from "@tanstack/react-router";
import type { WorkerLinkProps } from "@zenml/shared-kitaru/modules/workers";

/** This host's half of the workers route contract. */
export function LinkToWorker({
	workerId,
	className,
	children,
}: WorkerLinkProps) {
	return (
		<Link to="/workers/$workerId" params={{ workerId }} className={className}>
			{children}
		</Link>
	);
}
