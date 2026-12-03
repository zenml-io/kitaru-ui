import { useQueryClient } from "@tanstack/react-query";
import { TypedConfirmDialog } from "@zenml/hashi/components/TypedConfirmDialog";
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { toast } from "sonner";
import { apiKeyQueryKeys } from "../business-logic/api-key-queries";
import { getErrorMessage } from "../business-logic/get-error-message";
import { useDeleteApiKey } from "../business-logic/use-delete-api-key";
import type { ApiKey } from "../domain/api-key";

type DeleteApiKeyAlertDialogContainerProps = {
	apiKey: ApiKey;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function DeleteApiKeyAlertDialogContainer({
	apiKey,
	open,
	onOpenChange,
}: DeleteApiKeyAlertDialogContainerProps) {
	const queryClient = useQueryClient();
	const { scopeKey } = useKitaruContext();
	const { deleteApiKey, isPending } = useDeleteApiKey({
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: apiKeyQueryKeys.all(scopeKey),
			});
			toast.success(`Deleted ${apiKey.name}`);
			onOpenChange(false);
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete API key.")),
	});

	return (
		<TypedConfirmDialog
			title={`Delete ${apiKey.name}?`}
			description="Clients using it lose access right away. This can't be undone."
			name="DELETE"
			confirmLabel="Delete API key"
			pendingLabel="Deleting…"
			pending={isPending}
			open={open}
			onOpenChange={onOpenChange}
			onConfirm={() => deleteApiKey({ apiKeyId: apiKey.id })}
		/>
	);
}
