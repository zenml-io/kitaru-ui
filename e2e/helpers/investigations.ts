import type { components } from "@zenml/shared-kitaru/api/openapi";
import {
	SESSION_ACCOUNT_ID,
	SESSION_AGENT_ID,
	SESSION_LEFT_ID,
	SESSION_RIGHT_ID,
	sessionsPortMocks,
} from "../fixtures/sessions-port";
import type { Mocks } from "./mock-api";

export const INVESTIGATION_AGENT_ID = SESSION_AGENT_ID;
export const INVESTIGATION_ID = "0198f2c1-9a01-7f10-9c22-6b1d8e4a5f33";
export const PENDING_INVESTIGATION_ID = "0198f2c1-9a02-7f10-9c22-6b1d8e4a5f33";
export const COMPLETED_INVESTIGATION_ID =
	"0198f2c1-9a03-7f10-9c22-6b1d8e4a5f33";
export const INVESTIGATION_PAGE_TWO_ID = "0198f2c1-9a04-7f10-9c22-6b1d8e4a5f33";

const created = "2026-11-09T09:00:00";
const stamps = { created, updated: created };

type InvestigationResponse = components["schemas"]["InvestigationResponse"];
type InvestigationSessionResponse =
	components["schemas"]["InvestigationSessionResponse"];

export function investigation(
	overrides: Partial<InvestigationResponse> = {}
): InvestigationResponse {
	return {
		...stamps,
		id: INVESTIGATION_ID,
		owner_id: SESSION_ACCOUNT_ID,
		agent_id: INVESTIGATION_AGENT_ID,
		name: "Refunds issued without a policy check",
		description:
			"Did the agent check the refund policy before issuing a refund?",
		status: "in_progress",
		completed_sessions: 1,
		total_sessions: 2,
		metadata: {},
		started_at: created,
		ended_at: null,
		...overrides,
	};
}

export const investigations: InvestigationResponse[] = [
	investigation(),
	investigation({
		id: PENDING_INVESTIGATION_ID,
		name: "Escalations that never reached a human",
		status: "pending",
		completed_sessions: 0,
		started_at: null,
	}),
	investigation({
		id: COMPLETED_INVESTIGATION_ID,
		name: "Damaged-order refunds",
		status: "completed",
		completed_sessions: 2,
		ended_at: created,
	}),
];

/**
 * The walk: the first session is judged and asks at nothing in particular, the
 * second is unjudged and asks two questions.
 */
export function investigationSessions(
	investigationId = INVESTIGATION_ID
): InvestigationSessionResponse[] {
	const judged = investigationId === COMPLETED_INVESTIGATION_ID;
	const started = investigationId !== PENDING_INVESTIGATION_ID;
	return [
		{
			...stamps,
			id: `${investigationId}-a`,
			investigation_id: investigationId,
			session_id: SESSION_LEFT_ID,
			position: 0,
			questions: [
				{ key: "policy", question: "Was the refund policy checked?" },
			],
			verdict: started ? "problematic" : null,
		},
		{
			...stamps,
			id: `${investigationId}-b`,
			investigation_id: investigationId,
			session_id: SESSION_RIGHT_ID,
			position: 1,
			questions: [
				{ key: "policy", question: "Was the refund policy checked?" },
				{ key: "tone", question: "Was the reply's tone right?" },
			],
			verdict: judged ? "acceptable" : null,
		},
	];
}

/**
 * The session port's mocks plus investigations. The list pages by cursor: the
 * first page holds the three investigations above, the second one more.
 */
export function investigationsMocks(): Mocks {
	return {
		...sessionsPortMocks(),
		"/api/v1/investigations": {
			get: ({ query }) =>
				query.cursor
					? {
							items: [
								investigation({
									id: INVESTIGATION_PAGE_TWO_ID,
									name: "Second page investigation",
									status: "pending",
									completed_sessions: 0,
								}),
							],
							next_cursor: null,
						}
					: { items: investigations, next_cursor: "investigations-page-two" },
		},
		"/api/v1/investigations/{investigation_id}": {
			get: ({ pathParams }) =>
				[...investigations].find(
					(item) => item.id === pathParams.investigation_id
				) ?? { status: 404, body: { detail: "Not found" } },
			patch: ({ pathParams, body }) => ({
				...(investigations.find(
					(item) => item.id === pathParams.investigation_id
				) ?? investigation()),
				...(body as Partial<InvestigationResponse>),
			}),
		},
		"/api/v1/investigations/{investigation_id}/sessions": {
			get: ({ pathParams }) => ({
				items: investigationSessions(pathParams.investigation_id),
				next_cursor: null,
			}),
		},
		"/api/v1/investigations/{investigation_id}/sessions/{session_id}": {
			patch: ({ pathParams, body }) => ({
				...investigationSessions(pathParams.investigation_id).find(
					(item) => item.session_id === pathParams.session_id
				)!,
				...(body as Partial<InvestigationSessionResponse>),
			}),
		},
	};
}
