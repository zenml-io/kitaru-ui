import { Button } from "@zenml/hashi/primitives/button";
import { CopyValueRow } from "@zenml/shared-kitaru/ui/CopyValueRow";

type MemberInviteLinkProps = {
	link: string;
	onDone: () => void;
};

/** The activation link a new member finishes signing up with, and its copy. */
export function MemberInviteLink({ link, onDone }: MemberInviteLinkProps) {
	return (
		<div className="flex flex-col gap-4">
			<CopyValueRow value={link} copyLabel="Copy link" />
			<Button variant="outline" className="self-end" onClick={onDone}>
				Done
			</Button>
		</div>
	);
}
