import type { LoginPayload } from "@/modules/session/domain/login-schema";
import { loginUser as loginUserRequest } from "@/modules/session/domain/login-user";
import { type LoginSuccessResponse } from "@/modules/session/domain/types";
import type { FetchError } from "@zenml/shared-kitaru/api/domain";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import {
	useMutation,
	useQueryClient,
	type UseMutationOptions,
} from "@tanstack/react-query";

export function useLoginUser(
	options?: Omit<
		UseMutationOptions<LoginSuccessResponse, FetchError, LoginPayload, unknown>,
		"mutationFn"
	>
) {
	const { kitaruApiClient } = useKitaruApiRuntime();
	const queryClient = useQueryClient();
	const mutation = useMutation({
		...options,
		mutationFn: async (payload) => {
			const response = await loginUserRequest(payload, { kitaruApiClient });
			// Logout keeps the cache, so drop the previous account's data before
			// this one's private pages (and its recent places) read it
			queryClient.clear();
			return response;
		},
	});

	return {
		...mutation,
		loginUser: mutation.mutate,
		loginUserAsync: mutation.mutateAsync,
	};
}
