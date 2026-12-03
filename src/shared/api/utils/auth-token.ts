import { buildLocalStorageKey } from "@/shared/utils/storage-key";

const authTokenKey = buildLocalStorageKey("access-token");

export function getAuthToken(): string | undefined {
	return localStorage.getItem(authTokenKey) ?? undefined;
}

export function setAuthToken(token: string) {
	localStorage.setItem(authTokenKey, token);
}

export function clearAuthToken() {
	localStorage.removeItem(authTokenKey);
}
