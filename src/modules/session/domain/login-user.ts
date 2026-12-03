import type { LoginPayload } from "@/modules/session/domain/login-schema";
import { type LoginSuccessResponse } from "@/modules/session/domain/types";
import { setAuthToken } from "@/shared/api/utils/auth-token";
import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";

export type LoginUserArgs = LoginPayload;

export async function loginUser(
	payload: LoginUserArgs,
	{ kitaruApiClient }: KitaruApiClientContext
): Promise<LoginSuccessResponse> {
	const response = await kitaruApiClient.POST("/api/v1/login", {
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: { username: payload.username, password: payload.password ?? "" },
		bodySerializer: (body) =>
			new URLSearchParams({
				username: body?.username ?? "",
				password: body?.password ?? "",
			}).toString(),
	});

	const loginResponse = expectData(response);
	setAuthToken(loginResponse.access_token);

	return loginResponse;
}
