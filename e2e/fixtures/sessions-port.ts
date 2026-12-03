import type { components } from "@zenml/shared-kitaru/api/openapi";
import type { Mocks } from "../helpers/mock-api";

export const SESSION_AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";
export const SESSION_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f33";
export const SESSION_ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
export const SESSION_LEFT_ID = "0198f2c1-4a3b-7f10-9c22-6b1d8e4a0214";
export const SESSION_RIGHT_ID = "0198f2c1-4a3b-7f10-9c22-6b1d8e4a0219";
export const SESSION_PAGE_TWO_ID = "0198f2c1-4a3b-7f10-9c22-6b1d8e4a0231";
export const SESSION_EVALUATOR_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f33";
const created = "2026-11-09T09:00:00";
const stamps = { created, updated: created };
export const emptySessionPage = { items: [], next_cursor: null };

export function portSession(
	id = SESSION_LEFT_ID
): components["schemas"]["SessionDetailResponse"] {
	const replay = id === SESSION_RIGHT_ID;
	return {
		...stamps,
		id,
		owner_id: SESSION_ACCOUNT_ID,
		number: replay ? 219 : id === SESSION_PAGE_TWO_ID ? 231 : 214,
		name: replay
			? "Policy checked before refund"
			: "Refund issued without policy check",
		agent_id: SESSION_AGENT_ID,
		agent_version_id: SESSION_VERSION_ID,
		task_id: null,
		origin: replay ? "replay" : "imported",
		status: replay ? "completed" : "failed",
		inputs: "Can you refund order AC-91043? It arrived damaged.",
		outputs: "I have issued a full refund for your damaged order.",
		error: replay
			? null
			: "TimeoutError: policy service did not respond in 10s\n  File agent.py, line 82\n  await check_refund_policy(order)\n  File tools.py, line 41\n  raise TimeoutError()",
		started_at: created,
		ended_at: "2026-11-09T09:03:04",
		external_id: `trace-order-${replay ? "0219" : "0214"}`,
		imported_from: replay ? null : "langfuse",
		framework: "pydantic-ai",
		cost: replay ? "0.03" : "0.08",
		tokens: {
			input_tokens: 8213,
			output_tokens: 964,
			cached_input_tokens: null,
			reasoning_tokens: null,
		},
		llm_call_count: 4,
		tool_call_count: 3,
		metadata: { environment: "test" },
	};
}

export function portNodes(
	sessionId: string
): components["schemas"]["SessionNodeResponse"][] {
	const definitions: {
		name: string;
		type: "llm_call" | "tool_call";
		duration: number;
		parent?: number;
		failed?: boolean;
	}[] = [
		{ name: "gpt-4.1", type: "llm_call", duration: 1.2 },
		{ name: "lookup_order", type: "tool_call", duration: 0.4, parent: 0 },
		{ name: "gpt-4.1", type: "llm_call", duration: 1.4 },
		{
			name: "check_refund_policy",
			type: "tool_call",
			duration: 10,
			parent: 2,
			failed: sessionId === SESSION_LEFT_ID,
		},
		{ name: "gpt-4.1", type: "llm_call", duration: 1.3 },
		{ name: "issue_refund", type: "tool_call", duration: 0.5, parent: 4 },
		{ name: "gpt-4.1", type: "llm_call", duration: 1.2 },
	];
	let elapsed = 0;
	return definitions.map((definition, index) => {
		const start = new Date(`${created}Z`).getTime() + elapsed * 1000;
		elapsed += definition.duration;
		return {
			id: `0198f2c1-9999-7f10-9c22-${String(index + 1).padStart(12, "0")}`,
			session_id: sessionId,
			external_id: `call-${index}`,
			parent_external_id:
				definition.parent === undefined ? null : `call-${definition.parent}`,
			links: [],
			metadata: {},
			node_type: definition.type,
			name: definition.name,
			status: definition.failed ? "failed" : "completed",
			error: definition.failed
				? "TimeoutError: policy service did not respond in 10s"
				: null,
			started_at: new Date(start).toISOString(),
			ended_at: new Date(start + definition.duration * 1000).toISOString(),
			inputs: {
				text: "Check the order and refund policy",
				order_id: "AC-91043",
			},
			outputs: {
				text:
					definition.type === "llm_call"
						? "Let me check the order before issuing a refund."
						: "Order found",
			},
			input_text_selector: "/text",
			output_text_selector: "/text",
			reasoning_selectors: [],
			requested_model: definition.type === "llm_call" ? "gpt-4.1" : null,
			model: definition.type === "llm_call" ? "gpt-4.1" : null,
			model_provider: "openai",
			model_params: { temperature: 0.2 },
			tool_name: definition.type === "tool_call" ? definition.name : null,
			trace_id: `trace-${index}`,
			cost: "0.01",
		};
	});
}

export function portEvaluation(
	sessionId: string
): components["schemas"]["EvaluationResponse"] {
	return {
		...stamps,
		id: `evaluation-${sessionId}`,
		owner_id: SESSION_ACCOUNT_ID,
		session_id: sessionId,
		evaluator_version_id: null,
		evaluator_name: "policy_check",
		evaluator_version: 2,
		name: "policy_adherence",
		data_type: "bool",
		score: sessionId !== SESSION_LEFT_ID,
		passed: sessionId !== SESSION_LEFT_ID,
		value: null,
		task_id: null,
		explanation:
			"The refund was issued after check_refund_policy timed out. The policy never confirmed the order was eligible.",
	};
}

export function portReplay(): components["schemas"]["ReplayResponse"] {
	return {
		...stamps,
		id: "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f33",
		baseline_session_id: SESSION_LEFT_ID,
		result_session_id: SESSION_RIGHT_ID,
		status: "completed",
		override: { system_prompt: "Check the policy before every refund." },
		tool_policy: { default: { type: "passthrough" } },
		evaluators: [],
		evaluate_baselines: true,
		baseline_evaluation_mode: "force",
	};
}

export function sessionsPortMocks(): Mocks {
	return {
		"/api/v1/info": { get: { version: "0.27.0", auth_scheme: "none" } },
		"/api/v1/accounts/me": {
			get: {
				...stamps,
				id: SESSION_ACCOUNT_ID,
				name: "Bart",
				email: "bart@zenml.io",
				is_service_account: false,
				is_admin: true,
				active: true,
				metadata: { finished_onboarding_survey: true },
			},
		},
		"/api/v1/accounts": { get: emptySessionPage },
		"/api/v1/agents/{agent_id}": {
			get: {
				...stamps,
				id: SESSION_AGENT_ID,
				owner_id: SESSION_ACCOUNT_ID,
				name: "meridian-support",
				description: null,
				latest_version: 3,
			},
		},
		"/api/v1/agents/{agent_id}/versions": {
			get: {
				next_cursor: null,
				items: [
					{
						...stamps,
						id: SESSION_VERSION_ID,
						owner_id: SESSION_ACCOUNT_ID,
						agent_id: SESSION_AGENT_ID,
						version: 3,
						display_version: null,
						description: "Customer support with refund policy tools",
						run_spec: null,
						capabilities: {
							tools: ["lookup_order", "check_refund_policy", "issue_refund"],
							mcp_servers: [],
							skills: [],
						},
					},
				],
			},
		},
		"/api/v1/ui/sessions": {
			get: ({ query }) => ({
				items: (query.cursor
					? [SESSION_PAGE_TWO_ID]
					: [SESSION_LEFT_ID, SESSION_RIGHT_ID]
				).map((id) => ({
					session: portSession(id),
					evaluations: [portEvaluation(id)],
				})),
				next_cursor: query.cursor ? null : "sessions-page-two",
			}),
		},
		"/api/v1/sessions/{session_id}": {
			get: ({ pathParams }) => portSession(pathParams.session_id),
		},
		"/api/v1/sessions/{session_id}/nodes": {
			get: ({ pathParams }) => ({
				items: portNodes(pathParams.session_id!),
				next_cursor: null,
			}),
		},
		"/api/v1/annotations": { get: emptySessionPage },
		"/api/v1/evaluations": {
			get: ({ query }) => ({
				items: [
					portEvaluation(
						query.filter?.includes(SESSION_RIGHT_ID)
							? SESSION_RIGHT_ID
							: SESSION_LEFT_ID
					),
				],
				next_cursor: null,
			}),
		},
		"/api/v1/evaluators": {
			get: {
				items: [
					{
						...stamps,
						id: SESSION_EVALUATOR_ID,
						owner_id: SESSION_ACCOUNT_ID,
						agent_id: null,
						name: "policy_check",
						description: null,
						provider: null,
						connection_schema: null,
						latest_version: 2,
						logo_url: null,
						metadata: {},
					},
				],
				next_cursor: null,
			},
		},
		"/api/v1/replays": {
			get: ({ query }) => {
				const replay = portReplay();
				if (query.filter?.includes("result_session_id"))
					return {
						items: query.filter.includes(SESSION_RIGHT_ID) ? [replay] : [],
						next_cursor: null,
					};
				return {
					items: [
						replay,
						{
							...replay,
							id: "0198f2c1-cccc-7f10-9c22-6b1d8e4a5f33",
							status: "failed",
							result_session_id: null,
							error: "TimeoutError: policy service did not respond in 10s",
						},
					],
					next_cursor: null,
				};
			},
		},
		"/api/v1/cohorts": { get: emptySessionPage },
		"/api/v1/connections": { get: emptySessionPage },
		"/api/v1/importers": { get: emptySessionPage },
		"/api/v1/jobs": { get: emptySessionPage },
		"/api/v1/tasks": { get: emptySessionPage },
		"/api/v1/workers": { get: emptySessionPage },
	};
}
