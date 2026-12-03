import { useQueryClient } from "@tanstack/react-query";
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
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { toast } from "sonner";
import { useDeactivateUser } from "../business-logic/use-deactivate-user";
import { userQueryKeys } from "../business-logic/user-queries";
import type { KitaruUser } from "../domain/users";

type DeactivateMemberAlertDialogProps = {
	member: KitaruUser;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function DeactivateMemberAlertDialog({
	member,
	open,
	onOpenChange,
}: DeactivateMemberAlertDialogProps) {
	const queryClient = useQueryClient();
	const { scopeKey } = useKitaruContext();

	const { deactivateUser, isPending } = useDeactivateUser({
		onSuccess: () => {
			onOpenChange(false);
			queryClient.invalidateQueries({
				queryKey: userQueryKeys.all(scopeKey),
			});
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Deactivate account?</AlertDialogTitle>
					<AlertDialogDescription>
						<span className="font-medium text-foreground">{member.name}</span>{" "}
						will no longer be able to sign in. The account itself is kept, and
						an administrator can activate it again later.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter className="sm:justify-between">
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<Button
						variant="destructive"
						disabled={isPending}
						onClick={() => deactivateUser(member.id)}
					>
						{isPending ? "Deactivating..." : "Deactivate account"}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
