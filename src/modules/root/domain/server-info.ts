import type { components } from "@zenml/shared-kitaru/api/openapi";

export type AuthScheme = components["schemas"]["AuthScheme"];

export type ServerInfo = {
	id?: string;
	version: string;
	authScheme: AuthScheme;
	serverUrl?: string;
	dashboardUrl?: string;
	controlPlaneApiUrl?: string;
};

export function serverInfoFromApiToDomain(
	info: components["schemas"]["ServerInfoResponse"]
): ServerInfo {
	return {
		id: info.id ?? undefined,
		version: info.version,
		authScheme: info.auth_scheme,
		serverUrl: info.server_url ?? undefined,
		dashboardUrl: info.dashboard_url ?? undefined,
		controlPlaneApiUrl: info.control_plane_api_url ?? undefined,
	};
}

/**
 * Whether the server expects anyone to sign in. A server running with
 * `none` accepts every request unauthenticated and rejects every login grant,
 * so showing a login form there locks the app out of itself.
 */
export function requiresLogin(authScheme: AuthScheme): boolean {
	return authScheme !== "none";
}
