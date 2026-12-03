import { env } from "@/modules/root/domain/env";
import {
	createBearerMiddleware,
	createCsrfMiddleware,
	createErrorHandlingMiddleware,
	createKitaruApiClient,
} from "@zenml/shared-kitaru/api";
import { getAuthToken } from "../utils/auth-token";
import { getCsrfToken } from "../utils/csrf-token-cookie";

const defaultHeaders: HeadersInit = {
	"Content-Type": "application/json",
	"X-Kitaru-Client": "kitaru-ui",
};

const normalizedApiBaseUrl = env.VITE_API_BASE_URL;

export const apiClient = createKitaruApiClient({
	baseUrl: normalizedApiBaseUrl,
	credentials: "include",
	headers: defaultHeaders,
	middlewares: [
		createBearerMiddleware(getAuthToken),
		createCsrfMiddleware(getCsrfToken),
		createErrorHandlingMiddleware(),
	],
});
