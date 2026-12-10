import { MoreHorizontal } from "lucide-react";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import {
	narrowStory,
	pageStory,
	reviewDates,
	reviewId,
	type ReviewMeta,
} from "@zenml/hashi/storybook/table-review";
import type { KitaruUser } from "@zenml/shared-kitaru/api/domain/user";
import { MembersTable } from "./MembersTable";

export default {
	title: "Table review/Kitaru/MembersTable",
} satisfies ReviewMeta;

function user(
	seed: number,
	name: string,
	createdAt: Date,
	extra: Partial<KitaruUser> = {}
): KitaruUser {
	return {
		id: reviewId(2100 + seed),
		name,
		email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@acme.io`,
		metadata: {},
		isServiceAccount: false,
		isActive: true,
		createdAt,
		...extra,
	};
}

const users: KitaruUser[] = [
	user(1, "Zuri Negrin", reviewDates.hoursAgo(5)),
	user(2, "Priya Raman", reviewDates.daysAgo(3)),
	user(3, "Alexandria Montgomery-Featherstonehaugh", reviewDates.daysAgo(40), {
		isActive: false,
	}),
	user(4, "ci-deploy", reviewDates.lastYear(), { isServiceAccount: true }),
	user(5, "No Email", reviewDates.daysAgo(90), { email: undefined }),
];

const table = () => (
	<MembersTable
		users={users}
		currentUserId={users[0]!.id}
		renderActions={() => (
			<IconButton
				icon={<MoreHorizontal />}
				label="Member actions"
				variant="ghost"
				size="icon-sm"
			/>
		)}
	/>
);

export const Page = pageStory(table);
export const Narrow = narrowStory(table);
