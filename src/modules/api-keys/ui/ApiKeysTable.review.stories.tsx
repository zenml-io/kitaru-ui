import { MoreHorizontal } from "lucide-react";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Switch } from "@zenml/hashi/primitives/switch";
import {
	narrowStory,
	pageStory,
	reviewDates,
	reviewId,
	type ReviewMeta,
} from "@zenml/hashi/storybook/table-review";
import type { ApiKey } from "../domain/api-key";
import { ApiKeysTable } from "./ApiKeysTable";

export default {
	title: "Table review/Kitaru/ApiKeysTable",
} satisfies ReviewMeta;

function apiKey(
	seed: number,
	name: string,
	active: boolean,
	lastUsedAt?: Date
): ApiKey {
	return {
		id: reviewId(2000 + seed),
		name,
		ownerId: reviewId(4),
		active,
		lastUsedAt,
		createdAt: reviewDates.daysAgo(60),
		updatedAt: lastUsedAt ?? reviewDates.daysAgo(60),
	};
}

const apiKeys: ApiKey[] = [
	apiKey(1, "ci-deploy", true, reviewDates.minutesAgo(4)),
	apiKey(
		2,
		"customer-support-escalation-pipeline-production-service-account-key",
		true,
		reviewDates.hoursAgo(10)
	),
	apiKey(3, "laptop-zuri", false, reviewDates.daysAgo(9)),
	apiKey(4, "legacy-importer", false, reviewDates.lastYear()),
	apiKey(5, "unused-key", true),
];

const table = () => (
	<ApiKeysTable
		apiKeys={apiKeys}
		renderActive={(key) => <Switch checked={key.active} aria-label="Active" />}
		renderActions={() => (
			<IconButton
				icon={<MoreHorizontal />}
				label="API key actions"
				variant="ghost"
				size="icon-sm"
			/>
		)}
	/>
);

export const Page = pageStory(table);
export const Narrow = narrowStory(table);
