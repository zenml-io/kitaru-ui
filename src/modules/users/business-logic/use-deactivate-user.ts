import type { FetchError } from "@zenml/shared-kitaru/api/domain";
import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { deactivateUserRequest } from "../domain/deactivate-user";
import type { KitaruUser } from "../domain/users";

export function useDeactivateUser(
	options?: Omit<
		UseMutationOptions<KitaruUser, FetchError, string, unknown>,
		"mutationFn"
	>
) {
	const { kitaruApiClient } = useKitaruApiRuntime();
	const mutation = useMutation({
		...options,
		mutationFn: (accountId: string) =>
			deactivateUserRequest({ accountId }, { kitaruApiClient }),
	});

	return {
		...mutation,
		deactivateUser: mutation.mutate,
		deactivateUserAsync: mutation.mutateAsync,
	};
}
