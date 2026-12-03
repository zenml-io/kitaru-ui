import { getAuthToken } from "@/shared/api/utils/auth-token";

const accountSubjectPrefix = "account:";

/**
 * The API has no `/me`, so the only thing naming the caller is the `sub` claim
 * of its own access token. Reading it unverified is safe because the server
 * re-checks the signature on every request. Worker and task tokens carry a
 * different subject prefix and a server on `auth_scheme=none` issues no token
 * at all, so both resolve to no account.
 */
export function getCurrentAccountId(): string | undefined {
	const token = getAuthToken();
	if (!token) {
		return undefined;
	}

	const subject = readSubjectClaim(token);
	if (subject === undefined || !subject.startsWith(accountSubjectPrefix)) {
		return undefined;
	}

	return subject.slice(accountSubjectPrefix.length) || undefined;
}

function readSubjectClaim(token: string): string | undefined {
	const payloadSegment = token.split(".")[1];
	if (!payloadSegment) {
		return undefined;
	}

	try {
		const claims: unknown = JSON.parse(decodeBase64Url(payloadSegment));
		if (typeof claims !== "object" || claims === null || !("sub" in claims)) {
			return undefined;
		}
		return typeof claims.sub === "string" ? claims.sub : undefined;
	} catch {
		return undefined;
	}
}

function decodeBase64Url(segment: string): string {
	const base64 = segment.replaceAll("-", "+").replaceAll("_", "/");
	return atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}
