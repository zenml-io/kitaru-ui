import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import type { FetchError } from "@zenml/shared-kitaru/api/domain";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import {
	changePasswordRequest,
	type ChangePasswordParams,
} from "../domain/change-password";
import type { KitaruUser } from "../domain/users";

export function useChangePassword(
	options?: Omit<
		UseMutationOptions<KitaruUser, FetchError, ChangePasswordParams, unknown>,
		"mutationFn"
	>
) {
	const { kitaruApiClient } = useKitaruApiRuntime();
	const mutation = useMutation({
		...options,
		mutationFn: (params: ChangePasswordParams) =>
			changePasswordRequest(params, { kitaruApiClient }),
	});

	return {
		...mutation,
		changePassword: mutation.mutate,
		changePasswordAsync: mutation.mutateAsync,
	};
}
