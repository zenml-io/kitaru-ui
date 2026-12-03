import type { ReactNode } from "react";
import {
	Dialog,
	DialogContent,
	DialogTitle,
} from "@zenml/hashi/primitives/dialog";

type CreateApiKeyDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Runs once the close has played out, so the dialog doesn't change under its own exit. */
	onClosed: () => void;
	title: string;
	/** The form, or the new key once created. */
	children: ReactNode;
};

export function CreateApiKeyDialog({
	open,
	onOpenChange,
	onClosed,
	title,
	children,
}: CreateApiKeyDialogProps) {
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
				className="flex flex-col gap-4 rounded-xl bg-card p-5 sm:max-w-120"
			>
				<DialogTitle className="pr-6 text-title text-foreground">
					{title}
				</DialogTitle>
				{children}
			</DialogContent>
		</Dialog>
	);
}
