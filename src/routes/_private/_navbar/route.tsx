import { ShellLayout } from "@/modules/root/ui/ShellLayout";
import { CommandPaletteProvider } from "@/modules/command-palette";
import {
	DEFAULT_SESSIONS_SEARCH,
	SessionsRouteProvider,
} from "@zenml/shared-kitaru/modules/sessions";
import { fromSessionsSearch } from "@/modules/sessions/business-logic/sessions-search-schema";
import { CohortsRouteProvider } from "@zenml/shared-kitaru/modules/cohorts";
import { ExperimentsRouteProvider } from "@zenml/shared-kitaru/modules/experiments";
import { InsightsRouteProvider } from "@zenml/shared-kitaru/modules/insights";
import { InvestigationsRouteProvider } from "@zenml/shared-kitaru/modules/investigations";
import { LinkToInsight } from "@/shared/router/insights-route-adapter";
import {
	LinkToCompareExperimentRuns,
	LinkToEvaluator,
	LinkToExperiment,
	LinkToNewExperiment,
	LinkToRunExperiment,
} from "@/shared/router/experiments-route-adapter";
import {
	ImportProgressDockContainer,
	ImportsRouteProvider,
} from "@zenml/shared-kitaru/modules/imports";
import { EvaluationProgressDockContainer } from "@zenml/shared-kitaru/modules/evaluations";
import { JobsRouteProvider } from "@zenml/shared-kitaru/modules/jobs";
import { LinkToCohort } from "@/shared/router/cohorts-route-adapter";
import { LinkToJob, LinkToRunJobs } from "@/shared/router/jobs-route-adapter";
import { useInvestigationsNavigation } from "@/shared/router/use-investigations-navigation";
import {
	LinkToAgent,
	LinkToSession,
	LinkToSessionComparison,
} from "@/shared/router/sessions-route-adapter";
import {
	createFileRoute,
	useNavigate,
	useParams,
} from "@tanstack/react-router";
import { agentTabPaths } from "@/shared/router/agent-tab-navigation";

export const Route = createFileRoute("/_private/_navbar")({
	component: NavbarRouteAdapter,
});

function NavbarRouteAdapter() {
	const investigationsNavigation = useInvestigationsNavigation();
	const navigate = useNavigate();
	// Whatever agent the current route is under, if any.
	const { agentId: currentAgentId } = useParams({ strict: false });

	return (
		// Static navigation, so it can sit above every sessions screen.
		<SessionsRouteProvider
			navigation={{
				LinkToSession,
				LinkToSessionComparison,
				LinkToAgent,
				LinkToEvaluator,
			}}
		>
			<CohortsRouteProvider navigation={{ LinkToCohort }}>
				<ExperimentsRouteProvider
					navigation={{
						LinkToCompareExperimentRuns,
						LinkToEvaluator,
						LinkToExperiment,
						LinkToNewExperiment,
						LinkToRunExperiment,
					}}
				>
					<InvestigationsRouteProvider navigation={investigationsNavigation}>
						<InsightsRouteProvider navigation={{ LinkToInsight }}>
							<JobsRouteProvider navigation={{ LinkToJob, LinkToRunJobs }}>
								<ImportsRouteProvider
									navigation={{
										// An import fills an agent with sessions the analyzers
										// then read, so its progress belongs on Insights, which
										// lists every report of the agent.
										goToImportProgress: ({ agentId }) =>
											void navigate({
												to: agentTabPaths.insights,
												params: { agentId },
											}),
									}}
								>
									<CommandPaletteProvider>
										<ShellLayout />
										{/* Floats above every screen. */}
										<ImportProgressDockContainer
											currentAgentId={currentAgentId}
										/>
										<EvaluationProgressDockContainer
											onViewSessions={({ agentId, jobId }) =>
												void navigate({
													to: agentTabPaths.sessions,
													params: { agentId },
													search: fromSessionsSearch({
														...DEFAULT_SESSIONS_SEARCH,
														evaluationJobId: jobId,
													}),
												})
											}
										/>
									</CommandPaletteProvider>
								</ImportsRouteProvider>
							</JobsRouteProvider>
						</InsightsRouteProvider>
					</InvestigationsRouteProvider>
				</ExperimentsRouteProvider>
			</CohortsRouteProvider>
		</SessionsRouteProvider>
	);
}
