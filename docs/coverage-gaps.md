# API coverage gaps

What the Kitaru backend exposes that this app does not yet surface.

Baseline for the comparison is [zenml-io/kitaru#635](https://github.com/zenml-io/kitaru/pull/635)
(`cc586f2`), a read-only dashboard the backend team built to browse the spec-v2
server. It is a developer tool, not a product design — treat it as an inventory
of what the API can answer, not as a UI to copy.

Last checked against backend `0.21.0`.

## Missing entities

### Replays — no list page, no detail page

The module exists and its table is embedded in experiment run detail and in a
session's Replays tab. Still missing: a top-level list at `/replays` (filters:
`experiment_run_id`, `baseline_session_id`, `status`) and
`GET /api/v1/replays/{replay_id}` as a detail page showing the flattened config
(tool policy / override / evaluators) and the owning job.

### Tasks — nothing at all

`GET /api/v1/tasks` (filters: `job_id`, `kind` (repeatable), `status`,
`worker_id`), `GET /api/v1/tasks/{task_id}`.

`TaskResponse` carries 23 fields: `kind`, `status`, `attempt`, `job_id`,
`worker_id`, `agent_version_id`, `input_session_id`, `result_session_id`,
`claimed_at`, `heartbeat_at`, timing and `error`.

> **Never call `GET /api/v1/tasks/{task_id}/spec`.** It returns decrypted secret
> material. The same goes for secret values.

### Jobs — still a placeholder

`GET /api/v1/jobs` (filter: `status`), `GET /api/v1/jobs/{job_id}`,
`GET /api/v1/jobs/{job_id}/tasks`. The route currently renders `ComingSoonPanel`.

`JobResponse` is thin — status, timing, error — so a job is mostly a handle for
its tasks.

## Missing screens

### Experiment run detail

Done, except for the run's jobs —
`GET /api/v1/experiment-runs/{experiment_run_id}/jobs` is still never called.
Blocked on the jobs module below.

### Session detail

**Session-level payloads** — `inputs`, `outputs`, `expected` and `metadata` are
mapped in the domain but never rendered. `expected` matters: it is what
`exact_match` scores against.

(The Evaluations and Replays tabs are done.)

### Evaluator detail

`GET /api/v1/evaluations?evaluator_version_id=` answers "what has this evaluator
actually scored". The page shows versions only.

## Missing filters and columns

Session list filters the API supports and the toolbar omits: `provider`, `tag`,
`name`, `min_cost`, `max_cost`, and `agent_version_id` at workspace level.

Session list columns dropped despite being mapped: `llm_call_count`,
`tool_call_count`.

## Missing behaviour

### Polling

Every list and detail is manual-refresh, so an in-flight experiment run, replay
or job sits stale until someone presses Refresh. There is no push channel; the
backend dashboard polls every 3s and **stops on a terminal status**
(`completed` / `failed` / `canceled`). Worth adopting for experiment runs,
replays, jobs and workers.

### Cursor invalidation is a server contract

A cursor embeds a hash of the filters it was created with, so reusing one
across a changed filter set is a **422**, not merely wrong results. Every
container that paginates must reset its cursor stack when a filter changes —
this app does, but the rule is enforced server-side rather than being a
nicety.

## A job cannot say what kind of work it is

`JobResponse` carries no `kind` or `type`, and `/api/v1/jobs` has no kind filter,
so the jobs list can only show status and timing. `kind` lives on the task
(`agent` / `evaluator` / `importer`).

Deriving one per job does not work either: **25 of 27 jobs mix kinds** — a
replay job runs the agent and then scores it, e.g.
`["evaluator", "evaluator", "agent"]`. Only 2 are single-kind. So a job's type
is not a single value, and computing even a summary would cost a request per
row.

**Ask:** put a kind summary on `JobResponse` — a task-kind set, or a count per
kind — so a job row can say what it is without N+1 fetches.

## A replayed session cannot say which version produced it

Replay-origin sessions carry `agent_version_id: null` (0 of 10 set) even
though their task records one, so a replayed session cannot name the version
that produced it. Reaching it means session → task → `agent_version_id`,
which needs the tasks module.

The related gap — linking a replayed session back to its baseline — is closed:
the backend added `result_session_id` to the `/api/v1/replays` filters, and the
session header now links to the baseline it was replayed from.

## Known API limits

These block features rather than being oversights:

- **No totals anywhere.** Every list is `{items, next_cursor}`, so counts and
  "page N of M" are unavailable.
- **Sessions sort only by `created`.** `updated`, `started`, `ended`, `cost`,
  `name`, `status` and `id` are all rejected with `Invalid sort`, so sortable
  session columns are impossible.
- **No sort or filter by evaluation score**, so "worst failures first" has no
  server-side path.
- **`session_id` on `/api/v1/evaluations` takes one id**, not a list — verified,
  repeating the param keeps only the last. A page of sessions cannot have its
  evaluations fetched in one request.
- **Evaluation pages cap at `size=1000`** with no total, so a scope-wide
  fetch is only safe for a bounded scope (a cohort, an experiment run) and must
  report truncation rather than render blank cells.
