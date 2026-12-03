import { SurveyPageContainer } from "@/modules/survey/feature/SurveyPageContainer";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import { createFileRoute } from "@tanstack/react-router";
import { safeNextPath } from "@/modules/survey/domain/survey";

export const Route = createFileRoute("/_private/survey")({
	validateSearch: (search: Record<string, unknown>) => ({
		next: safeNextPath(search.next),
	}),
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(userQueries.currentUser(context)),
	component: SurveyRoute,
});

function SurveyRoute() {
	const currentAccount = Route.useLoaderData();
	const { next } = Route.useSearch();
	return <SurveyPageContainer currentAccount={currentAccount} next={next} />;
}
