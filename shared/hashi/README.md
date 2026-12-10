# @zenml/hashi (Hashi)

Hashi — the shared design system for ZenML frontend apps.

Currently exposes:

- `@zenml/hashi/globals.css`, the canonical stylesheet with generic ZenML at `:root`/`.dark`, Kitaru under `[data-app="kitaru"]` and Kaizen under `[data-app="kaizen"]`.
- `@zenml/hashi/primitives/*` — shadcn-style primitives (Button, Input, DropdownMenu, …).
- `@zenml/hashi/components/*` — higher-level composed components (identity bands, switcher pills, brand marks, …).
- `@zenml/hashi/lib/*` — pure helpers (`cn`, `state-styles`).

## Consumers

- `apps/kitaru-ui` (OSS) — consumes `@zenml/hashi/globals.css` (Kaizen theme via `<html data-app="kaizen">`, with next-themes dark mode).
- Other internal ZenML apps — consume primitives, components, and lib helpers.

### Opting an app into Kaizen

Import `@zenml/hashi/globals.css` and set `data-app="kaizen"` on `<html>`. That is the whole switch: Rethink Sans comes with `globals.css` (via `@fontsource/rethink-sans`), so the app adds no font import of its own. The body and selection rules only apply when the attribute is on `<html>`; token overrides also work on a wrapper. Kaizen has a dark palette: add the `.dark` class to `<html>` (kitaru-ui does this through next-themes). Apps that skip the attribute render exactly as before.

Kaizen screens use a few additive props. Callers that omit them render as before:

- `TooltipContent` takes `keys` (one key or a chord, drawn as keycaps) and `note` (a quieter phrase after the label). `IconButton` forwards `keys`.
- `TabsList` takes `size` (`default`, `sm`) and `tone` (`primary` for page tabs, `foreground` for panel and drawer tabs). `TabsIndicator` draws one underline that follows the open tab in place of each trigger's own.
- `Button` has an `outline-destructive` variant. `Avatar` has an `xs` (20 px) size and `AvatarFallback` a `tint` (0 to 5).
- `@zenml/hashi/components/StatusMark` draws the run and step status glyph (`status`, `size` 12, 14 or 16).

For motion, mount `MotionProvider` once around a Kaizen screen so reduced motion applies. `MOTION.md` lists the motion components, their imports and values.

The token values Kaizen sets are listed in `CONTRIBUTING.md`.

## Brand themes

ZenML is the default brand at `:root`, with light and dark modes. Kitaru
overrides the shared semantic tokens under `[data-app="kitaru"]`. Kaizen does
the same under `[data-app="kaizen"]`: warm stone and sage, Rethink Sans, in
light and dark (dark is the `[data-app="kaizen"].dark, .dark [data-app="kaizen"]` block). Its tokens are generated from the
prototype's hex values, which stay in comments next to each oklch.

## Conventions

### File layout

Every component lives in its own folder, named after the component, with its
source and stories colocated inside:

```
src/primitives/dropdown-menu/
├── dropdown-menu.tsx
└── dropdown-menu.stories.tsx

src/components/WorkspaceIdentityBand/
├── WorkspaceIdentityBand.tsx
└── WorkspaceIdentityBand.stories.tsx

```

| Directory                | Case           | Example                                           |
| ------------------------ | -------------- | ------------------------------------------------- |
| `src/components/`        | **PascalCase** | `WorkspaceIdentityBand/WorkspaceIdentityBand.tsx` |
| `src/primitives/`        | kebab-case     | `dropdown-menu/dropdown-menu.tsx`                 |
| `src/lib/`, `src/hooks/` | kebab-case     | `state-styles.ts`, `use-foo.ts`                   |

- Files in `src/components/` use **PascalCase**, matching the exported component name (folder and file name both = `WorkspaceIdentityBand`).
- Files in `src/primitives/` keep **kebab-case** to stay compatible with the `shadcn` CLI generator (`npx shadcn add dropdown-menu` writes a flat `dropdown-menu.tsx` — move it into `dropdown-menu/dropdown-menu.tsx` after).
- Non-component TypeScript files (`lib/`, `hooks/`) stay flat and kebab-case as usual — no per-file folder.

Import specifiers are unchanged by the folder move and still mirror the component name — `package.json` `exports` use repeated-`*` targets to reach into the per-component folder: `"./components/*": "./src/components/*/*.tsx"` resolves `@zenml/hashi/components/<Name>` → `./src/components/<Name>/<Name>.tsx`. Nested family directories are not supported — the wildcard reaches exactly one folder level (a deeper path would double-substitute into a broken target). Group related components in Storybook titles (`Components/Timeline/...`) instead. PascalCase paths therefore reach PascalCase files; primitives stay lower-case on both sides.

One DX cost: TypeScript's reverse export-map lookup only follows the first `*`, so editors no longer suggest hashi subpath imports for new code — existing imports keep resolving fine, but new ones need the specifier typed out by hand.

## Storybook & tests

The package ships its own Storybook (`pnpm --filter @zenml/hashi storybook`, port 6007) with a Brand (ZenML/Kitaru) × Mode (light/dark) toolbar. Every component has colocated `X.stories.tsx`; the stories double as the test suite — `pnpm --filter @zenml/hashi test` renders all of them headless in Chromium with axe accessibility assertions, plus a story-coverage guard that fails when a component lacks stories.

**Adding or changing a component? Read `CONTRIBUTING.md`** — recipe, definition-of-done checklist, and the accessibility policy. The short version: no component lands without stories, four-combo verification, and green `test` + `typecheck`.

### Adding more content

When adding more, place sources under `src/` and add a subpath to `package.json` `exports` (the `./globals.css` entry is the existing pattern). Bump `private: true` to `false` and add a real `version` if/when publishing to npm.
