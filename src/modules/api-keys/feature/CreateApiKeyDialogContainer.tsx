import { useQueryClient } from "@tanstack/react-query";
import { useKitaruContext } from "@zenml/shared-kitaru/contexts";
import { useState } from "react";
import { apiKeyQueryKeys } from "../business-logic/api-key-queries";
import { useCreateApiKey } from "../business-logic/use-create-api-key";
import { ApiKeyCreated } from "../ui/ApiKeyCreated";
import { CreateApiKeyDialog } from "../ui/CreateApiKeyDialog";
import { CreateApiKeyFormContainer } from "./CreateApiKeyFormContainer";

type CreateApiKeyDialogContainerProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CreateApiKeyDialogContainer({
	open,
	onOpenChange,
}: CreateApiKeyDialogContainerProps) {
	const queryClient = useQueryClient();
	const { scopeKey } = useKitaruContext();
	const [plaintextKey, setPlaintextKey] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);
	const { createApiKeyAsync } = useCreateApiKey();

	function handleOpenChange(nextOpen: boolean) {
		// The list refreshes once the key is put away, so the new row doesn't
		// move under the dialog while its key is still on screen.
		if (!nextOpen && plaintextKey) {
			void queryClient.invalidateQueries({
				queryKey: apiKeyQueryKeys.all(scopeKey),
			});
		}
		onOpenChange(nextOpen);
	}

	return (
		<CreateApiKeyDialog
			open={open}
			onOpenChange={handleOpenChange}
			title={plaintextKey ? "API key created" : "Create API key"}
			onClosed={() => {
				setPlaintextKey(null);
				setSaved(false);
			}}
		>
			{plaintextKey ? (
				<ApiKeyCreated
					plaintextKey={plaintextKey}
					saved={saved}
					onCopy={() => setSaved(true)}
					onDone={() => handleOpenChange(false)}
				/>
			) : (
				<CreateApiKeyFormContainer
					onCreate={async ({ name }) => {
						const issued = await createApiKeyAsync({ name });
						setPlaintextKey(issued.plaintextKey);
					}}
					onCancel={() => handleOpenChange(false)}
				/>
			)}
		</CreateApiKeyDialog>
	);
}
