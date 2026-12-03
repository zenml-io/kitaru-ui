import { CopyButton } from "@zenml/hashi/components/CopyButton";

/**
 * A resource's ID as a Property value: the full ID in mono, truncating with
 * the whole ID as its title, then a Copy ID button. `size` is the button's;
 * a dense drawer passes `icon-xs`
 */
export function IdValue({
	id,
	size = "icon-sm",
}: {
	id: string;
	size?: "icon-sm" | "icon-xs";
}) {
	return (
		<>
			<span className="min-w-0 truncate font-mono" title={id}>
				{id}
			</span>
			<CopyButton text={id} label="Copy ID" size={size} className="shrink-0" />
		</>
	);
}
