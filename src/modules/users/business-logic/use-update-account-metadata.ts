import { updateAccountMetadata } from "@/modules/users/domain/update-account-metadata";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { userQueryKeys } from "./user-queries";

export function useUpdateAccountMetadata() {
	const runtime = useKitaruApiRuntime();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			accountId,
			metadata,
		}: {
			accountId: string;
			metadata: Record<string, unknown>;
		}) => updateAccountMetadata(accountId, metadata, runtime),
		onSuccess: (account) =>
			queryClient.setQueryData(
				userQueryKeys.current(runtime.scopeKey),
				account
			),
	});
}
