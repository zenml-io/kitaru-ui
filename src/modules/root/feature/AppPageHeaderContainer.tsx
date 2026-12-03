import { PageHeader } from "@zenml/hashi/components/PageHeader";
import { withCrumbAfter } from "@zenml/shared-kitaru/feature/page-header-crumbs";
import { usePageHeaderContent } from "@zenml/shared-kitaru/feature/page-header-store";
import { usePageCrumbs } from "./use-page-crumbs";

/** The trail from the routes, plus what the screen in view publishes. */
export function AppPageHeaderContainer() {
	const content = usePageHeaderContent();
	return (
		<PageHeader
			crumbs={withCrumbAfter(usePageCrumbs(), content)}
			actions={content?.actions}
			panel={content?.panel}
			sidePanel={content?.sidePanel}
		/>
	);
}
