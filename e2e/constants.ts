// e2e/constants.ts
// Overridable so parallel checkouts on one machine don't share (and reuse) one preview server.
export const E2E_PORT = Number(process.env.E2E_PORT ?? 4173);
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;
