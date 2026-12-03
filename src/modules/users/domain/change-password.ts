import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import { userFromApiToDomain, type KitaruUser } from "./users";

export type ChangePasswordParams = {
	accountId: string;
	oldPassword: string;
	password: string;
};

/** The account update endpoint carries a password and metadata, nothing else. */
export async function changePasswordRequest(
	{ accountId, oldPassword, password }: ChangePasswordParams,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<KitaruUser> {
	const response = await kitaruApiClient.PATCH("/api/v1/users/{account_id}", {
		params: { path: { account_id: accountId } },
		body: { old_password: oldPassword, password },
	});
	return userFromApiToDomain(expectData(response));
}
