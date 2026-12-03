import { useQueryClient } from "@tanstack/react-query";
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { useState } from "react";
import { useCreateUser } from "../business-logic/use-create-user";
import { userQueryKeys } from "../business-logic/user-queries";
import type { CreateUserDialogSuccess } from "../domain/users";
import { InviteMemberDialog } from "../ui/InviteMemberDialog";
import { CreateUserFormContainer } from "./CreateUserFormContainer";
import { CreateUserSuccessContainer } from "./CreateUserSuccessContainer";

type CreateUserDialogContainerProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CreateUserDialogContainer({
	open,
	onOpenChange,
}: CreateUserDialogContainerProps) {
	const queryClient = useQueryClient();
	const { scopeKey } = useKitaruContext();
	const [invited, setInvited] = useState<CreateUserDialogSuccess | null>(null);
	const { createUserAsync } = useCreateUser({
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: userQueryKeys.all(scopeKey) }),
	});

	return (
		<InviteMemberDialog
			open={open}
			onOpenChange={onOpenChange}
			onClosed={() => setInvited(null)}
			invitedName={invited?.username}
		>
			{invited ? (
				<CreateUserSuccessContainer
					userId={invited.userId}
					activationToken={invited.activationToken}
					onDone={() => onOpenChange(false)}
				/>
			) : (
				<CreateUserFormContainer
					onInvite={async ({ username, email }) =>
						setInvited(await createUserAsync({ name: username, email }))
					}
					onCancel={() => onOpenChange(false)}
				/>
			)}
		</InviteMemberDialog>
	);
}
