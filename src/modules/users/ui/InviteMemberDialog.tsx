import type { ReactNode } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from "@zenml/hashi/primitives/dialog";

type InviteMemberDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Runs once the close has played out, so the dialog doesn't change under its own exit. */
	onClosed: () => void;
	/** The member just invited; the description then points at their link. */
	invitedName?: string;
	/** The form, or the invite link once sent. */
	children: ReactNode;
};

export function InviteMemberDialog({
	open,
	onOpenChange,
	onClosed,
	invitedName,
	children,
}: InviteMemberDialogProps) {
	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			onOpenChangeComplete={(isOpen) => {
				if (!isOpen) onClosed();
			}}
		>
			<DialogContent
				overlayClassName="bg-(--alert-dialog-backdrop)"
				className="flex flex-col gap-5 rounded-xl bg-card p-5 sm:max-w-110"
			>
				<div className="flex flex-col gap-1 pr-6">
					<DialogTitle className="text-title text-foreground">
						Invite a new member
					</DialogTitle>
					<DialogDescription className="text-label text-muted-foreground-text">
						{invitedName
							? `Invited ${invitedName}. Share this link so they can finish signing up.`
							: "Send an invitation to join Kitaru."}
					</DialogDescription>
				</div>
				{children}
			</DialogContent>
		</Dialog>
	);
}
