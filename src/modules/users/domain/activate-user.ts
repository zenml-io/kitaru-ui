import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import { userFromApiToDomain } from "./users";

export type ActivateUserParams = {
	userId: string;
	activationToken: string;
	password: string;
};

/** Unauthenticated: the account cannot log in until this sets its password. */
export async function activateUser(
	{ userId, activationToken, password }: ActivateUserParams,
	{ kitaruApiClient }: KitaruApiClientContext
) {
	const response = await kitaruApiClient.POST(
		"/api/v1/users/{account_id}/activate",
		{
			params: { path: { account_id: userId } },
			body: { activation_token: activationToken, password },
		}
	);
	return userFromApiToDomain(expectData(response));
}
