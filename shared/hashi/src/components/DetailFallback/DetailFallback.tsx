import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@zenml/hashi/primitives/empty";

/** Why a detail tab has nothing to show */
export function DetailFallback({
	title,
	description,
}: {
	title: string;
	description: string;
}) {
	return (
		<Empty>
			<EmptyHeader>
				<EmptyTitle>{title}</EmptyTitle>
				<EmptyDescription>{description}</EmptyDescription>
			</EmptyHeader>
		</Empty>
	);
}
