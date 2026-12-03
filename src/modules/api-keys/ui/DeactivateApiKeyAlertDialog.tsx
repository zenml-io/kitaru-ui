import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@zenml/hashi/primitives/alert-dialog";
import { Button } from "@zenml/hashi/primitives/button";

type DeactivateApiKeyAlertDialogProps = {
	name: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
	isPending: boolean;
};

export function DeactivateApiKeyAlertDialog({
	name,
	open,
	onOpenChange,
	onConfirm,
	isPending,
}: DeactivateApiKeyAlertDialogProps) {
	return (
		<AlertDialog
			open={open}
			// A running request can't be dismissed halfway.
			onOpenChange={(next) => (isPending ? undefined : onOpenChange(next))}
		>
			<AlertDialogContent className="gap-0 overflow-clip p-0 [--dialog-max-width:30rem]">
				<AlertDialogHeader className="place-items-start p-5 text-left">
					<AlertDialogTitle className="text-balance">
						Deactivate {name}?
					</AlertDialogTitle>
					<AlertDialogDescription className="text-pretty">
						Clients using it can&apos;t connect until you turn it back on.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="h-15 flex-row items-center justify-end gap-2 border-t border-muted bg-secondary px-5">
					<AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
					<Button disabled={isPending} onClick={onConfirm}>
						Deactivate
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
