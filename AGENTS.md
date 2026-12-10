# AGENTS.md

This file provides guidance to AI coding agents (Codex, Cursor, Claude, etc.) when working with code in this repository.

## Development Commands

### Essential Commands

```bash
pnpm install          # Install dependencies (uses pnpm, not yarn!)
pnpm dev              # Start development server (default port 5173)
pnpm build            # Build for production (tsc + vite build)
pnpm lint             # Run oxlint
pnpm format           # Format code with oxfmt (repo root)
pnpm test:unit        # Run unit tests (Vitest)
pnpm test:e2e          # Run e2e tests headless (requires pnpm build first)
pnpm test:e2e:ui       # Interactive Playwright UI mode — use this when writing tests
pnpm test:e2e:install  # One-time: download Chromium browser (~150MB)
pnpm preview          # Preview the production build locally
pnpm --filter @zenml/shared-kitaru generate:types -- <base-url>
```

### Authentication & Proxy

> **Migration done.** The app has moved off the ZenML server (cookie + CSRF) onto the Kitaru backend (JWT bearer). Both serve their API under `/api/v1` — Kitaru moved there from a bare `/v1` in backend PR #781, so anything still spelling paths `/v1/...` is stale.

API requests are relative (`/api/v1/...`). In development the Vite dev server proxies `/api/v1` to `VITE_BACKEND_URL` (default `http://localhost:8000`, the Kitaru backend from `docker compose up` in the `kitaru` repo) so frontend and backend share an origin. For cross-origin deployments set `VITE_API_BASE_URL` to an absolute backend origin (for example `https://backend.test.com`).

Auth is a JWT bearer token: `POST /api/v1/login` (form-encoded username/password) returns `access_token`, which is stored in `localStorage` (`src/shared/api/utils/auth-token.ts`) and attached by `createBearerMiddleware`. Private routes gate on token presence in `src/routes/_private/route.tsx`, and a `401` from any query clears the token and redirects to `/login`.

Local backend credentials are `default` / `password`. Note the backend's `KITARU_SERVER_AUTH_SCHEME` defaults to `none` (every request runs as the default account and `POST /api/v1/login` returns 401); the UI currently requires a token, so run the backend with `KITARU_SERVER_AUTH_SCHEME=local` for the login flow to work.

## Architecture Overview

### Technology Stack

- **Framework:** Vite 8 + React 19 (SPA)
- **Routing:** @tanstack/react-router (file-based with auto code-splitting)
- **Server state:** @tanstack/react-query
- **Forms:** React Hook Form + Zod validation
- **Styling:** Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- **UI primitives:** `@zenml/hashi` (Base UI + class-variance-authority, shadcn-style `components.json`)
- **Icons:** lucide-react
- **Notifications:** Sonner
- **Theming:** next-themes
- **Type safety:** TypeScript (strict mode) with generated types from the Kitaru OpenAPI spec
- **Compiler:** React Compiler (via Babel plugin)
- **Testing:** Vitest
- **Pre-commit:** Lefthook via the root `lefthook.yml` (oxlint auto-fix on staged files)

### Project Structure

- Kitaru feature modules (agents, sessions, cohorts, experiments, jobs, …) live in [`shared/kitaru`](../../shared/kitaru/README.md) and are mounted by both this app and `apps/zenml-pro-ui`. `src/modules/<module>` holds host-only modules (auth `session`, `users`, `api-keys`, `device-verification`, `settings`, `survey`, `analytics`, `root`) and host search schemas for shared features (`insights`, `jobs`, `sessions`). Follow the shared [Screens](../../shared/kitaru/docs/coding-standards/screens.md) guide for layout, headers, theme scope, forms and verification.
- Every module, here or in `shared/kitaru`, uses the same layers:
  - **domain/** — module-owned types (entity types and derived-state shapes used across the module), API/request functions, and API↔domain mappers (`<entity>FromApiToDomain`). Functions in this layer must operate on raw API shapes — converting them into domain types or extracting/normalizing fields off the API response. Pure functions that classify, categorize, filter, or otherwise derive from already-domain types belong in business-logic, even when their return type is defined here.
  - **business-logic/** — TanStack Query definitions, mutation hooks, and module-specific pure logic operating on domain types (classifiers, predicates, status categorizers, state derivers used by features/UI).
  - **feature/** — stateful containers, provider composition, and feature entrypoints
  - **util/** — small module-scoped utilities
  - **ui/** — stateless presentational components
- Keep modules split by layer from the start rather than growing a flat module and reorganizing later.

**Layer import rules** — each layer may only import from layers marked ✅:

| Importer →         | feature | business-logic |     domain      | ui  | util |
| ------------------ | :-----: | :------------: | :-------------: | :-: | :--: |
| **feature**        |   ✅    |       ✅       |       ✅        | ✅  |  ✅  |
| **business-logic** |   ❌    |       ✅       |       ✅        | ❌  |  ✅  |
| **domain**         |   ❌    |       ❌       |       ✅        | ❌  |  ✅  |
| **ui**             |   ❌    |       ❌       | ✅ (types only) | ✅  |  ✅  |
| **util**           |   ❌    |       ❌       |       ❌        | ❌  |  ✅  |

- `src/routes/*` — file-based TanStack Router route definitions; these contain `beforeLoad` logic for data preloading and redirects, plus page metadata
- `src/shared/router/*-route-adapter.tsx` — route adapters that implement a shared feature's route context (`<X>RouteProvider`) with TanStack `Link`/`useNavigate`; route files mount the shared containers from `@zenml/shared-kitaru/modules/<module>` inside them
- `src/shared/api/domain/*` — transport layer: `apiClient` and the `FetchError` class
- `src/shared/api/utils/*` — API-specific helpers such as auth-token storage and response error handling
- `../../shared/kitaru/src/api/openapi.d.ts` — generated OpenAPI types (do not hand-edit)
- `src/shared/api/*` must not import router concerns (`notFound`, route context, etc.); keep router-aware helpers in `src/shared/router/` or module layers
- `src/shared/router/utils/*` — router-aware helpers such as `ensureQueryDataOr404`, which translates missing records to TanStack Router's `notFound()`
- `src/shared/utils/*` — shared utilities (`styles.ts` for `cn()`, `build-page-titles.ts`)
- Root Module bootstrap code (`queryClient`, root providers) belongs in `src/modules/root/`
- Root Module global resources (server info, session, config) belong in `src/modules/root/domain/*`
- `src/assets/styles` holds the global stylesheet; the app keeps no icon or image files

### Generated Files

Two files are auto-generated. Do not hand-edit them:

- `src/routeTree.gen.ts` — generated by the TanStack Router Vite plugin from `src/routes/`
- `../../shared/kitaru/src/api/openapi.d.ts` — generated by `pnpm --filter @zenml/shared-kitaru generate:types -- <base-url>` from the Kitaru OpenAPI spec

`src/routeTree.gen.ts` is excluded from oxlint. The generated OpenAPI declaration file is still part of the TypeScript source tree so schema drift is caught by type-checking and tests.

## General Best Practices

- Prefer composition over inheritance
- Keep components focused; lift state only as needed
- Use component variants (via `cva`) for styling variations rather than inline conditionals
- Prefer writing Tailwind classes in the `ui` layer, but feature/layout shells may use them when intentional
- Keep `feature/` components as thin orchestrators: they wire data and compose UI, but delegate markup and styling to `ui/` components. If a feature component is growing Tailwind-heavy JSX, extract presentational pieces to `ui/`
- Avoid duplicating code or inventing hyper-generic abstractions: inspect existing flows before writing new components or helpers
- Prefer focused components over catch-all versions; duplicating two purposeful components is often clearer than a single complex abstraction
- Reference existing implementations for similar features

### Data Fetching Pattern

All API interactions follow a consistent pattern. Request definitions belong to the owning module, not generic shared folders.

**Request functions** — define actual read/write API functions in `src/modules/<module>/domain/*`.

- Keep these functions focused on transport and response parsing.
- Do not export custom React Query fetcher helpers for reads when `queryOptions(...)` can express the query API directly.

**API ↔ domain mappers** — for any non-trivial transformation between API shape (OpenAPI types) and frontend domain shape, extract the transformation into a dedicated mapper function in `domain/*` using the naming convention:

- `<entity>FromApiToDomain` — e.g. `sessionFromApiToDomain`, `apiKeyFromApiToDomain`
- `<entity>FromDomainToApi` — used when sending a domain object back to the API (mirror of `FromApiToDomain`; add when a real write path needs it)

Trivial pass-throughs don't need a mapper — e.g. returning the API array unchanged, or renaming a single field — those can stay inline in the fetch function. Only extract when there's real shape change, enrichment, or normalization.

**Queries** — define TanStack Query keys and query collections in `src/modules/<module>/business-logic/*`.

- Export grouped key factories such as `xQueryKeys`.
- Export grouped query factories such as `xQueries`.
- Build read APIs with `queryOptions(...)` or `infiniteQueryOptions(...)` so they are reusable from both route loaders and components.

**Mutations** — define and export mutation hooks from `src/modules/<module>/business-logic/*`.

- Keep the underlying write request function in `domain/`.
- Wrap `useMutation(...)` in a module hook (e.g. `useVerifyDevice`, `useLoginUser`).
- Return the mutation result plus domain-named aliases for `mutate`/`mutateAsync` (e.g. `verifyDevice`, `verifyDeviceAsync`) for ergonomic usage in features.
- Do not use `mutationOptions(...)` for module mutations.

Components should consume the exported module mutation hooks directly.

**Cross-module orchestration** — when a mutation needs to chain multiple domain actions (e.g. activate server then login), define that orchestration in the owning module's `feature/` layer.

For a current query-key and query-options example, see `src/modules/users/business-logic/user-queries.ts`.

**Current data loading flow:**

- Route `beforeLoad` handlers call `context.queryClient.ensureQueryData(...)` to preload data
- Components use module mutation hooks for write operations
- Global 401 handling: `QueryCache.onError` in `query-client.ts` redirects to `/login?next=...` on `FetchError` with status 401
- Mutation errors are handled locally in the form/container that triggered them

### Path Aliasing

The codebase uses `@/*` as an alias for `src/*`:

```typescript
import { apiClient } from "@/shared/api/domain/api-client";
import { deviceQueries } from "@/modules/device/business-logic/device-queries";
```

Configured in both `tsconfig.json` and `vite.config.ts` (via Vite's `resolve.tsconfigPaths` option).

### Form Handling

Forms use React Hook Form + Zod:

- Define a Zod schema in `domain/<name>-schema.ts`
- Use `zodResolver(schema)` with `useForm(...)` in the form container
- Use `Controller` for controlled field components
- Wire submission to the module's exported mutation hook
- Follow the shared [form conventions](../../shared/kitaru/docs/coding-standards/screens.md#forms) for field errors, inline server errors and compiler-safe `useFormState` subscriptions

See the login form at `src/modules/session/feature/LoginFormContainer.tsx` for the current form and authentication flow.

### Components & Styling

- UI primitives and components come from `@zenml/hashi` (`components.json` aliases point there); Kitaru building blocks come from `@zenml/shared-kitaru/ui/*`. This app has no local primitive layer
- Interface icons come from `lucide-react`. Brand, provider and service logos come from Hashi's service-logo set as SVGR components (`import SlackLogo from "@zenml/hashi/assets/service-logos/slack.svg?react"`); add a logo Hashi lacks there with the `add-service-logo` skill
- Keep Tailwind utility classes; oxfmt's Tailwind sorting orders them
- Prefer focused components over overly generic abstractions
- Keep cross-module `ui/` primitives placement-agnostic: if a shared component is consumed by a different module (for example, `sessions/ui/SessionVersionMenu` used from `agents/feature/`), its props shouldn't name the caller — expose a generic composition slot (`leading?: ReactNode`, `children`, etc.) instead. Module-local `ui/` components used only within their own module can stay module-specific in their props

See [DESIGN.md](./DESIGN.md) for design-related guidelines.

### Coding Conventions

- Define React components with `function` declarations instead of arrow functions
- Stick to strict typing: no `any`, prefer `type` aliases, and colocate types near usage
- Do not use type assertions to hide incompatible or unvalidated data; narrow or validate it instead. `as const` for literal query keys and other immutable literal values is allowed.
- Use PascalCase for React component and context files (e.g. `Dashboard.tsx`, `DashboardContainer.tsx`, `AuthContext.tsx`)
- Suffix feature-layer smart components (stateful containers) with `Container` (e.g. `ApiKeysPageContainer.tsx`, `LoginFormContainer.tsx`)
- Use kebab-case for hook files and start them with `use-` (e.g. `use-debounced-value.ts`, `use-investigations-navigation.ts`)
- Use kebab-case for utilities, API calls, domain-layer files, and business-logic files (e.g. `api-client.ts`, `fetch-device.ts`, `device-queries.ts`)
- Exception: route files should follow TanStack Router naming requirements when those differ (e.g. pathless/layout route conventions)
- Use `selectedId?: string` when omission is meaningful. Preserve explicit `null` when the API or state model distinguishes it from an omitted value; do not change those semantics for style.
- Keep comments minimal — code should be self-explanatory. Don't add comments (incl. JSDoc) that restate a name or type (e.g. a `/** ... */` on a well-named field/prop). Comment only genuinely non-obvious "why" (tricky edge cases, surprising decisions), and keep those lean.

### Networking

- `apiClient` targets `/api/v1/...` by default and attaches `Authorization: Bearer <token>` via `createBearerMiddleware`
- Optional override: set `VITE_API_BASE_URL` to send requests to `<origin>/api/v1/...`
- Default headers: `Content-Type: application/json`, `X-Kitaru-Client: kitaru-ui`
- Login is a special case that overrides content type to `application/x-www-form-urlencoded`
- Vite proxies `/api/v1` to `VITE_BACKEND_URL` in development
- Non-OK responses throw `FetchError` (see `throw-fetch-error-from-response.ts`)
- `credentials: "include"` and the CSRF middleware are still wired for the legacy cookie flow, for compatibility. Changes to them require checking the affected authentication flows; do not remove them as unrelated cleanup

## Git Conventions

### Docs Maintenance

Before committing or pushing a PR, check whether `README.md` and `AGENTS.md` need updating to reflect your changes. Common triggers:

- New or renamed folders, modules, or routes
- Added/removed dependencies or scripts
- Changes to the data fetching, auth, or networking patterns
- New generated files or build steps

Keep both files accurate — stale docs erode trust faster than missing docs.

### PR Titles

Follow the root `AGENTS.md` Conventional Commits policy; `.github/workflows/pr-title-lint.yml` enforces it.

## Testing

- Follow the shared [test policy](../../shared/kitaru/docs/coding-standards/screens.md#verification-and-useful-tests) when choosing or pruning coverage; the host-specific harness rules follow.
- Test files must be named `*.spec.ts` or `*.spec.tsx` and colocated next to the file they test
- Run tests with `pnpm test:unit`
- Write unit tests for non-trivial logic in `util/` and `business-logic/` layers — if a function has edge cases, branching, or data transformation that could silently break, it needs a test
- Hooks with complex state transitions or derived logic are good candidates for testing with `renderHook` from Testing Library
- Don't test presentational UI components unless they contain logic; prefer testing the logic in isolation

### E2E Tests

- E2E test files live in `e2e/specs/` and are named `*.spec.ts`
- Import `test` and `expect` from `e2e/fixtures/test.ts`, not directly from `@playwright/test`
- Follow existing specs such as `e2e/specs/replay-handoff.spec.ts`. Seed the bearer token before navigation, or `_private` routes redirect to `/login` before API mocks run. The shared fixture exports `mockApi`; there is no `authenticatedPage` fixture.
- Add per-test mocks with `await mockApi({ "/api/v1/some-endpoint": fixture })` **before** calling `page.goto()` — mock-api registers the route handler lazily, and loaders run during navigation
- Any `/api/v1/*` call with no matching mock returns HTTP 500 and fails the test — add the endpoint to the mock map when you see "Unmocked endpoint: X" in output
- Mock keys are typed against `../../shared/kitaru/src/api/openapi.d.ts` — TypeScript catches schema drift at compile time
- Locator priority: `getByRole` → `getByLabel` → `getByText` → `getByTestId` (last resort) — never CSS class selectors
- `pnpm build` must be run before `pnpm test:e2e` — the test server runs `pnpm preview` against `dist/`

## CI

The monorepo `.github/workflows/ci.yml` runs lint, format check, typecheck, build, unit tests, and E2E tests for non-draft PRs targeting `main` or `staging`, and pushes to `main` or `staging`. See that workflow for exact commands and caching. Follow the root guide for local validation scope.

GitHub Actions changes are audited separately by `.github/workflows/zizmor.yml`.

### GitHub Actions hardening

- Every workflow must declare explicit `permissions:` using least privilege. Build/test workflows should normally use `contents: read`; release workflows should only request the write scopes they actually need.
- Pin all `uses:` actions to full commit SHAs, keeping a nearby version comment for human review and Dependabot maintenance.
- Set `persist-credentials: false` on `actions/checkout` unless the workflow explicitly needs persisted git credentials.
- Dependabot is configured only for the `github-actions` ecosystem and targets `staging`; do not add npm/pnpm Dependabot updates unless explicitly requested because they are intentionally avoided to reduce noise.
- Match the version, inputs, and configuration in `.github/workflows/zizmor.yml` when checking workflow or Dependabot changes locally.
