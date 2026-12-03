import { Link } from "@tanstack/react-router";
import type {
	JobLinkProps,
	RunJobsLinkProps,
} from "@zenml/shared-kitaru/modules/jobs";

export function LinkToJob({ jobId, className, children }: JobLinkProps) {
	return (
		<Link to="/jobs/$jobId" params={{ jobId }} className={className}>
			{children}
		</Link>
	);
}

export function LinkToRunJobs({
	experimentRunId,
	className,
	children,
}: RunJobsLinkProps) {
	return (
		<Link to="/jobs" search={{ run: experimentRunId }} className={className}>
			{children}
		</Link>
	);
}
