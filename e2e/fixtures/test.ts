// e2e/fixtures/test.ts
import { test as base, expect } from "@playwright/test";
import { mockApi as mockApiHelper, type Mocks } from "../helpers/mock-api";

type TestFixtures = {
	mockApi: (mocks: Mocks) => Promise<void>;
};

export const test = base.extend<TestFixtures>({
	mockApi: async ({ page }, provide) => {
		await provide((mocks) => mockApiHelper(page, mocks));
	},
});

export { expect };
