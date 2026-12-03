import { expectData } from "@zenml/shared-kitaru/api/utils/unwrap-api-result";
import type { KitaruApiClientContext } from "@zenml/shared-kitaru/api";
import { serverInfoFromApiToDomain, type ServerInfo } from "./server-info";

export async function fetchServerInfo({
	kitaruApiClient,
}: KitaruApiClientContext): Promise<ServerInfo> {
	const response = await kitaruApiClient.GET("/api/v1/info");
	return serverInfoFromApiToDomain(expectData(response));
}
