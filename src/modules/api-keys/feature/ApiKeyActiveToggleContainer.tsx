import { useQueryClient } from "@tanstack/react-query";
import { Switch } from "@zenml/hashi/primitives/switch";
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { useState } from "react";
import { toast } from "sonner";
import { apiKeyQueryKeys } from "../business-logic/api-key-queries";
import { getErrorMessage } from "../business-logic/get-error-message";
import { useUpdateApiKey } from "../business-logic/use-update-api-key";
import type { ApiKey } from "../domain/api-key";
import { DeactivateApiKeyAlertDialog } from "../ui/DeactivateApiKeyAlertDialog";

type ApiKeyActiveToggleContainerProps = {
	apiKey: ApiKey;
};

export function ApiKeyActiveToggleContainer({
	apiKey,
}: ApiKeyActiveToggleContainerProps) {
	const queryClient = useQueryClient();
	const { scopeKey } = useKitaruContext();
	const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);

	const { updateApiKey, isPending } = useUpdateApiKey({
		onSuccess: () =>
			queryClient.invalidateQueries({
				queryKey: apiKeyQueryKeys.all(scopeKey),
			}),
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update API key.")),
	});

	return (
		<>
			<Switch
				aria-label={`${apiKey.name} active`}
				checked={apiKey.active}
				disabled={isPending}
				// Turning a key off asks first; turning it on doesn't.
				onCheckedChange={(checked) =>
					checked
						? updateApiKey({ apiKeyId: apiKey.id, active: true })
						: setIsDeactivateOpen(true)
				}
			/>
			<DeactivateApiKeyAlertDialog
				name={apiKey.name}
				open={isDeactivateOpen}
				onOpenChange={setIsDeactivateOpen}
				isPending={isPending}
				onConfirm={() =>
					updateApiKey(
						{ apiKeyId: apiKey.id, active: false },
						{ onSettled: () => setIsDeactivateOpen(false) }
					)
				}
			/>
		</>
	);
}
