import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import type { CreateUserDialogSuccess } from "./users";

export type CreateUserParams = {
	name: string;
	email?: string;
};

type CreateUserRequestArgs = CreateUserParams;

/**
 * Created without a password, so the account starts inactive and the response
 * carries its activation token once — the only time it is ever readable.
 */
export async function createUserRequest(
	params: CreateUserRequestArgs,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<CreateUserDialogSuccess> {
	const response = await kitaruApiClient.POST("/api/v1/users", {
		body: {
			name: params.name,
			email: params.email || null,
			// Every account this dialog creates is a plain member. Admin is granted
			// afterwards, so it is never a field on the create form.
			is_admin: false,
		},
	});

	const data = expectData(response);
	if (!("activation_token" in data)) {
		throw new Error("Activation token not returned from API");
	}

	return {
		userId: data.id,
		username: data.name,
		activationToken: data.activation_token,
	};
}
