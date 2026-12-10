# Contributing to @zenml/hashi

How to add or change a component so the design system stays trustworthy.
The Storybook is the canonical reference for hashi; a component without
stories does not exist as far as consumers are concerned, and CI enforces
that (see Enforcement below).

## Brand theming

### Kaizen

`[data-app="kaizen"]` in `src/styles/globals.css` is the Kaizen brand: warm
stone and sage with Rethink Sans, in light and dark; dark is the
`[data-app="kaizen"].dark, .dark [data-app="kaizen"]` block. It sets
the existing semantic tokens plus the semantic tokens in the table below, as
`oklch()` with the source hex in a comment. Convert hex by script and check
that each value round-trips to the same 8-bit sRGB. Tokens the prototype never
draws (info, teal, charts, sidebar accent, status foregrounds, archived, member
tints 4 and 5) are signed-off picks from the same palette. Kaizen keeps
`--radius` at the 0.5rem default. In stories, a `data-crop` attribute marks the
box a brand-parity capture targets; keep it like a `data-testid`.

**Semantic tokens.** These tokens are declared at `:root`, `.dark` and every `[data-app]` scope as an alias of an existing token, so ZenML and Kitaru compute what their utilities did before. Kaizen sets each one to a literal. `--primary-muted`, `--success-muted`, `--warning-muted` and `--destructive-muted` are now variables instead of `@theme` mixes, so a brand can set a literal; their default is still the 12% mix.

| Token                   | `:root` alias                                  | Kaizen                      |
| ----------------------- | ---------------------------------------------- | --------------------------- |
| `--selected`            | `var(--accent)`                                | `#f7f8f3`                   |
| `--footer`              | `var(--secondary)`                             | `#faf8f5`                   |
| `--bubble`              | `var(--accent)`                                | `#efebe4`                   |
| `--terminal`            | `var(--foreground)`                            | `#2b2824`                   |
| `--tertiary-foreground` | `var(--muted-foreground)`                      | `#8a7e72`                   |
| `--faint-foreground`    | `var(--muted-foreground)`                      | `#b5aca0`                   |
| `--keycap`              | `var(--secondary-foreground)`                  | `#5f574e`                   |
| `--divider`             | `var(--border)`                                | `#efebe4`                   |
| `--chip-border`         | `var(--border)`                                | `#e2ddd4`                   |
| `--connector`           | `var(--border)`                                | `#cfc8be`                   |
| `--status-running`      | `var(--warning)`                               | `#5d7545`                   |
| `--primary-wash`        | `var(--primary-muted)`                         | `#f3f6ee`                   |
| `--primary-border`      | `var(--primary)`                               | `#9dae89`                   |
| `--selection`           | `var(--primary)`                               | `#dfe4d5`                   |
| `--warning-border`      | `var(--warning)`                               | `#ead9b5`                   |
| `--warning-bar`         | `var(--warning)`                               | `#d9b577`                   |
| `--destructive-border`  | `var(--destructive)`                           | `#e8c9ca`                   |
| `--diff-del`            | `var(--destructive-muted)`                     | `#f8e9e9`                   |
| `--diff-add`            | `var(--success-muted)`                         | `#ebf0e3`                   |
| `--shadow-active`       | shadow color at 12% and a `var(--border)` ring | `#413d371f`, `#e9e4dc` ring |

**Zero-diff contract.** Kaizen must not change a pixel for ZenML or Kitaru. Every new `:root` variable aliases an existing variable or equals the value the class used before. Every class swap in a component computes to today's value. Kaizen-only values live under `[data-app="kaizen"]`, and rules that tokens cannot express (focus outline, active tab weight, field selection, field focus on mouse, field focus transition, ghost icon, pressed and disabled states, the secondary button fill, the per-tone tabs values, the neutral pill ground, the menu popup's focus outline, the toast's padding, border, type, width and shadow, the confirm's width below sm, base type, selection, pointer cursor and mono size, the unchecked checkbox's focus edge, the pressable card's press and transition) are scoped there too. The button press scale (`active:scale-(--control-press)`) creates a stacking context during the press for every brand, even at scale 1, with no pixel change. Before a change merges, confirm ZenML and Kitaru render identically in Storybook.

**Geometry tokens.** Buttons, fields, tabs, badges, checkboxes, segmented choices, tooltips, dialogs, menus, avatars and toasts read their size, padding, gap, radius, color and press scale from variables declared at `:root` with today's values. Kaizen overrides them. Change a default and every brand moves, so only change one on purpose. "Unset" below means the variable is `initial`, so the class keeps its own fallback or the property inherits.

| Group                     | Tokens                                                                                                           | Default                                                            | Kaizen                                                                   |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Control height            | `--control-height`, `-sm`, `-xs`, `-lg`                                                                          | 2.25, 2, 1.5, 2.5rem                                               | 2, 1.75, 1.5, 2.25rem                                                    |
| Control padding           | `--control-px`, `-sm`, `-xs`, `-lg`                                                                              | 1, 0.75, 0.5, 1.5rem                                               | 0.75, 0.625, 0.5, 1rem                                                   |
| Control padding with icon | `--control-px-icon[-sm,-xs,-lg]`                                                                                 | 0.75, 0.625, 0.375, 1rem                                           | same as `--control-px`                                                   |
| Control gap               | `--control-gap`, `-sm`, `-xs`                                                                                    | 0.5, 0.375, 0.25rem                                                | 0.375, 0.375, 0.25rem                                                    |
| Control radius, press     | `--control-radius`, `--control-press`, `--card-press`                                                            | `var(--radius-md)`, 1, 1                                           | 4px, 0.98, 0.99                                                          |
| Primary button            | `--button-primary`, `--button-primary-foreground`                                                                | primary pair                                                       | foreground, background                                                   |
| Field                     | `--field-height`, `--field-height-sm`                                                                            | 2.25, 2rem                                                         | 2.25, 2rem                                                               |
| Field padding and radius  | `--field-px`, `--field-radius`                                                                                   | 0.75rem, `var(--radius-md)`                                        | 0.625rem, 0.5rem                                                         |
| Textarea                  | `--field-px-textarea`, `--field-radius-textarea`                                                                 | 0.625rem, `var(--radius-lg)`                                       | 0.625rem, 0.5rem                                                         |
| Field focus ring          | `--field-ring`                                                                                                   | in-class fallback (ring at 50%)                                    | ring at 15%                                                              |
| Field text                | `--field-text`, `--field-leading`, and `-md` variants                                                            | 1rem under md, 0.875rem from md up                                 | 0.875rem at every width                                                  |
| Tabs list (line)          | `--tabs-list-height`, `--tabs-list-padding`, `--tabs-gap`                                                        | 2.25rem, 3px, 0.25rem                                              | 100%, 0, 1.25rem                                                         |
| Tabs trigger              | `--tabs-trigger-height`, `-px`, `-py`, `-pb`                                                                     | `calc(100% - 1px)`, 0.5rem, 0.25rem, `var(--tabs-trigger-py)`      | auto, 0, 0, 13px                                                         |
| Tabs line and color       | `--tabs-underline-offset`, `--tabs-foreground`                                                                   | -5px, foreground at 75%                                            | 0, muted foreground                                                      |
| Badge                     | `--badge-px`, `--badge-py`, `--badge-border`, `--badge-weight`                                                   | 0.5rem, 0.125rem, 1px, 500                                         | 0.5rem, 1px, 0, initial                                                  |
| Button disabled and ghost | `--control-disabled-opacity`, `--control-px-ghost`, `--button-ghost-foreground`                                  | 0.5, unset, unset                                                  | 0.4, 0.5rem, secondary foreground (muted foreground on icon squares)     |
| Textarea sizing           | `--field-sizing-textarea`                                                                                        | content                                                            | fixed                                                                    |
| Tabs type and margin      | `--tabs-font-size`, `--tabs-line-height`, `--tabs-trigger-mb`                                                    | 0.875rem, 1.25/0.875, 0 (size sm: 0.75rem, 1rem)                   | -1px margin on drawer and compact tabs, set by scoped rules              |
| Badge icon and tints      | `--badge-px-icon`, `--badge-neutral-foreground`, `--badge-success-muted`, `-warning-muted`, `-destructive-muted` | `var(--badge-px)`, muted foreground, status at 15%                 | 0.375rem, keycap, primary muted, warning muted, destructive muted        |
| Checkbox                  | `--checkbox-border`                                                                                              | input                                                              | muted foreground                                                         |
| Segmented group           | `--segmented-bg`, `-radius`, `-padding`, `-gap`, `-width`                                                        | transparent, 0, 0, 0.5rem, auto                                    | muted, 0.5rem, 0.125rem, 0.125rem, fit-content                           |
| Segmented item            | `--segmented-item-py`, `-border`, `-radius`, `-bg`, `--segmented-foreground`, `--segmented-weight`               | 0.375rem, 1px, `var(--radius-md)`, card, foreground, 500           | 0.25rem, 0, control radius, transparent, secondary foreground, 400       |
| Segmented states          | `--segmented-selected-bg`, `-selected-foreground`, `--segmented-hover-bg`                                        | primary muted, primary text, secondary                             | primary, primary foreground, transparent                                 |
| Tooltip                   | `--tooltip-radius`, `-px`, `-weight`, `-shadow`, `-note`                                                         | `var(--radius-md)`, 0.75rem, unset, `0 0 #0000`, background at 70% | control radius, 0.5rem, 500, `var(--shadow-md)`, faint foreground        |
| Tooltip keycap            | `--tooltip-kbd`, `--tooltip-kbd-foreground`                                                                      | background at 20% over foreground, background                      | keycap, border                                                           |
| Dialog shell              | `--dialog-bg`, `-radius`, `-padding`, `-gap`, `-max-width`                                                       | background, `var(--radius-lg)`, 1.5rem, 1rem, 32rem                | popover, 0.75rem, 1.25rem, 1.25rem, 25rem                                |
| Dialog backdrop, shadow   | `--dialog-backdrop`, `--alert-dialog-backdrop`, `--dialog-shadow`, `--alert-dialog-shadow`                       | black at 50%, dialog's, `var(--shadow-lg)`, dialog's               | foreground at 20%, at 40%, `var(--shadow-xl)`, `var(--shadow-md)`        |
| Dialog text               | `--dialog-header-gap`, `-title-size`, `-title-leading`, `--dialog-description`                                   | unset, unset, unset, muted foreground                              | 0.5rem, 1rem, 1.5, secondary foreground                                  |
| Menu and popover shell    | `--menu-radius`, `-padding`, `-display`, `-gap`                                                                  | `var(--radius-md)`, 0.25rem, block, 0                              | 0.625rem, 0.375rem, flex, 0.125rem                                       |
| Menu rows                 | `--menu-item-height-icon`, `-item-gap-icon`, `-icon-size`, `-icon-color`                                         | auto, 0.5rem, 1rem, muted foreground                               | 2.125rem, 0.625rem, 0.875rem, keycap                                     |
| Menu separator            | `--menu-separator`, `-separator-mx`, `-separator-my`                                                             | border, -0.25rem, 0.25rem                                          | muted, 0, 0.125rem                                                       |
| Avatar                    | `--avatar-border`                                                                                                | black at 10% (white at 10% in dark)                                | transparent                                                              |
| Avatar text               | `--avatar-text[-sm,-xs]`, `--avatar-leading[-sm,-xs]`, `--avatar-weight`                                         | 0.875, 0.75, 0.75rem; leading 1.25/0.875, 1/0.75, 1/0.75; unset    | 0.75, 0.625, 0.625rem; leading 1/0.75, 0.75/0.625, 0.75/0.625; 600       |
| Toast                     | `--toast-bg`, `--toast-foreground`, `--toast-border`                                                             | popover, popover foreground, border                                | terminal, primary foreground, border (a scoped rule sets its width to 0) |

**Motion tokens.** `src/lib/motion.ts` (`@zenml/hashi/lib/motion`) holds the prototype's springs, durations, eases, staggers and waits with no dependencies, and `globals.css` declares their CSS twins at `:root` as `--motion-*` variables, with the eases also available as `ease-settle`, `ease-emphasis`, `ease-drawer`, `ease-glide` and `ease-roll` utilities. `src/storybook/motion-twins.test.ts` keeps the two equal. Tailwind's `ease-out`, `ease-in-out` and default transition curve are unchanged, so no existing component moves differently. A Kaizen Card with `role="button"` sinks to `--card-press` through a Kaizen-scoped rule. `scripts/motion/motion.mjs` replays prototype traces against stories and gates them; see its header. Hashi depends on `motion` (the prototype's exact version) for components that need a motion runtime: import it from `motion/react` only inside those components, never from tokens, utils, decorators or plain primitives. `scripts/motion/bundle.mjs` builds consumer fixtures and fails if a plain Button, CSS-only or tokens-only app pulls the runtime in. `MOTION.md` lists every value, import and replay, and the reduced-motion policy; a change to `lib/motion.ts` updates its tables in the same PR.

**Shared-element morphs.** A control that hands off to an arriving element calls `captureMorph(id, element)` from `@zenml/hashi/lib/morph` (no dependencies) when pressed; the arriving element takes `useMorphIn(id)` from `@zenml/hashi/components/SharedElement` and grows out of that box once, if the capture is under `morph.freshMs` old. The morph starts on the next frame, so a light screen opens it at its first frame as a heavy one does. A highlight that glides between rows is a `SharedElement` with a `layoutId` inside a `SharedElementGroup`; give the group a new `scope` when the screen reloads so nothing glides in from content that is gone. Ids belong to the app.

The tooltip keycap reads `--tooltip-kbd` and `--tooltip-kbd-foreground`, whose defaults read on the inverted tooltip ground in light and dark. No caller outside Kaizen passes `keys`, so the defaults change no rendered pixel for ZenML or Kitaru.

The nine type roles (`text-micro`, `text-label`, `text-value`, `text-eyebrow`, `text-cell-lead`, `text-body`, `text-title`, `text-h20`, `text-h24`) are utilities in `globals.css`. They are registered with tailwind-merge in `src/lib/utils.ts`, so they merge with other `text-*` classes correctly.

Never style a component with a Tailwind palette utility such as `bg-blue-100`.
It ignores the brand, so the component stops following the theme. Use a theme
token.

## Adding a component

A component that replaces ad-hoc implementations starts with an audit: grep
every existing usage in `apps/zenml-pro-ui`, `shared/kitaru` and
`shared/zenml`, and put a table in the plan mapping each one to the new API,
with an explicit out-of-scope verdict for any that don't fit.

1. **Place the source.** Every component lives in its own folder, named after
   the component, alongside its stories:
   - `src/primitives/<name>/<name>.tsx` — shadcn-style primitives, kebab-case
     (`dropdown-menu/dropdown-menu.tsx`).
   - `src/components/<Name>/<Name>.tsx` — composed, brand-aware components,
     PascalCase (`WorkspaceIdentityBand/WorkspaceIdentityBand.tsx`, folder and
     file name = export name).
   - Every component folder sits DIRECTLY under its root — nested family
     directories are not supported. The exports wildcards reach exactly one
     folder level: a deeper path double-substitutes into a broken specifier
     (imports stop resolving). Group related components
     in Storybook titles instead (`title: "Components/Timeline/<Name>"`).
   - The `package.json` exports wildcards pick the file up automatically; no
     exports edit is needed for a new component.
     `src/storybook/folder-layout.test.ts` guards the folder shape in CI.
   - Using `npx shadcn add <c>`? It writes a flat file
     (`src/primitives/<c>.tsx`) — move it into its own folder
     (`src/primitives/<c>/<c>.tsx`) before continuing.
   - Editor auto-import no longer suggests hashi subpath imports for new
     code (TypeScript's reverse export-map lookup is first-star-only against
     the repeated-`*` targets) — type the `@zenml/hashi/...` specifier
     manually. Existing imports still resolve fine.
2. **Write the stories** — `<Name>.stories.tsx` in the same folder as
   `<Name>.tsx`, same basename. Conventions:
   - `import type { Meta, StoryObj } from "@storybook/react-vite"`.
   - Title taxonomy: `Primitives/<Name>` or `Components/<Name>`; components in
     a subdirectory group under it (`Components/Timeline/<Name>`).
   - Import the subject relatively (`./X`); cross-folder imports use the
     `@zenml/hashi/...` self-alias.
   - Cover: an args-driven `Default`, every variant/size/state, one realistic
     composed example. Use real-looking copy, never lorem ipsum. Shared demo
     rosters/lists live in `src/storybook/fixtures.ts` — extend it instead of
     re-declaring fixtures.
   - When `src/lib/` already models the domain (e.g. `lib/timeline/`,
     `lib/onboarding.ts`), build story data through those helpers instead of
     hand-rolling parallel shapes — the story should exercise the same code
     path the app does.
   - Overlay components: trigger-driven stories plus exactly ONE always-open
     story named `Open` with
     `parameters: { docs: { story: { inline: false, iframeHeight: N } } }`
     (keeps autodocs pages usable — all stories of a file mount together
     there). Exception: brand-parity stories named `Kaizen*` (and the
     tooltip's `WithNote`) are always-open too. They use the same
     `inline: false` and `iframeHeight` parameters and exist so a brand's
     shell can be compared under that brand's toolbar global.
   - Use hashi's own primitives in story chrome (`Button`, `IconButton`, ...)
     — never hand-roll approximations of them.
   - A global decorator already applies brand (`data-app`) / mode (`.dark`)
     and a `TooltipProvider`; never set those per story.
3. **Verify in every combo.** `pnpm --filter @zenml/hashi storybook`
   (port 6007) and flip the Brand and Mode toolbars: ZenML/Kitaru/Kaizen ×
   light/dark. A component is not done until all
   of them read well.
4. **Run the gates.**
   - `pnpm --filter @zenml/hashi typecheck` — type-checks the package AND the
     stories + `.storybook/` config (`tsconfig.storybook.json`).
   - `pnpm --filter @zenml/hashi exec vitest run --project unit` — runs the
     node guards (including story coverage). Run only the
     `*.browser.spec.tsx` specs for the parts you changed; CI runs the full
     browser suite.

## Definition of done

- [ ] Colocated `X.stories.tsx` with Default + variants + composed example
- [ ] All six brand × mode combos verified in the Storybook toolbar
- [ ] Unit guards (`--project unit`) and the changed parts' browser specs green
- [ ] No violations in the Storybook Accessibility panel
- [ ] `pnpm typecheck` green
- [ ] No `react-router`, store, data-client, or app-code imports (pure UI)
- [ ] Component colors use Hashi theme tokens; no color literals.
- [ ] Text contrast ≥ 4.5:1 (3:1 for large text) on the surfaces it renders on
- [ ] Icon-only buttons have `aria-label`; images/labeled spans have a role

## Accessibility policy

Check the Storybook Accessibility panel (axe) for every story; CI does not
run stories. Disabling a rule is allowed only per story, only with a comment explaining why, and only when the
violation is a story-only artifact (e.g. two Toasters mounted to demo the
`position` prop) or a documented upstream/API gap. Never disable rules
globally; never silence a violation that users would hit in production.

## Enforcement

- `src/storybook/folder-layout.test.ts` fails CI when a component's files
  aren't colocated in a well-formed `<Name>/<Name>[.suffix].tsx` folder
  directly under its root (nested family directories are not supported),
  or when a file anywhere in the package's content dirs (`src/`,
  `.storybook/`, `docs/`) is an iCloud sync-conflict duplicate (` 2.tsx`
  etc).
- `src/storybook/story-coverage.test.ts` fails CI when any `.tsx` file under
  `src/primitives/` or `src/components/` (recursively, subdirectories
  included) lacks a colocated `.stories.tsx`. Colocated `.spec.tsx` and `.test.tsx`
  files are exempt — they test a component, they aren't one.
- `src/storybook/service-logo-contract.test.ts` re-measures every SVG in
  `assets/service-logos/` and fails CI when a mark is not 20px-dominant and
  centered at (12,12) in a 24x24 frame. It shares the measuring code with the
  normalizer (`scripts/lib/logo-contract.mjs`), so a logo dropped in by hand
  instead of through `logo:normalize` is held to exactly the same geometry.
- `tsconfig.json` excludes stories from the package build program;
  `tsconfig.storybook.json` type-checks them (chained into `typecheck`).
- Consumers never see story code: the `./globals.css` export points at
  `src/styles/consumer.css` (excludes `*.stories.tsx` from the Tailwind scan)
  and `*.stories` subpaths are null-exported in `package.json`.

## Changing an existing component

Update its stories in the same PR when behavior, variants, or visuals change.
The stories are the spec — a stale story is a lying spec. Run the same gates.

## Figma library (optional)

Hashi's Figma library is the **"Hashi Design System"** file
(`IZhfgAOIPjDObsCtpFKhRY`, ZenML org). Building a component there is
optional and carries no code link. If you build one:

1. **Give it its own page** in the library, laid out per
   `docs/figma-page-template.md` (spec header card + showcase stage; the
   fastest path is cloning an existing templated page and rewriting the
   copy). Rules that keep builds consistent:
   - Bind every fill/stroke to a library variable and every text node to a
     text style — no raw hex, no raw fonts. Read the ramp with
     `getLocalTextStylesAsync` and map each text role before creating text; if
     no style fits, add a named one (`text/<size>[-<weight>]`, `mono/…`,
     `label/<purpose>`, `heading/<purpose>`) rather than detaching. Audit
     `textStyleId === ""` before finishing.
   - Variant axes mirror what the stories enumerate — never invent axes the
     code cannot express, and verify visual claims against the component's
     actual CSS, not story labels or comments.
   - Icons in the library are outline vectors: recolor instances by setting
     vector **fills**, never strokes (stroke overrides render double glyphs).
   - Overlay components (dialogs, sheets, popovers) are built as static
     content surfaces only — portals, backdrops, and animations are
     runtime-only and are not drawn.
   - Paint opacity on a variable-bound fill does not reach instances: bind
     tinted fills and strokes to alpha companion variables (`tint/<token>-15`
     fills, `-30` strokes) instead.
   - When a build fills a slot (`footerSlot`, `actionsSlot`), build the real
     component the consumer renders there as its own set, and grep every
     consumer's className for extra appearances to add as variants.
   - Before structural edits to the library (slots, restructures), save a
     named Figma version; publish with a changelog and a team heads-up,
     without bundling unrelated backlog.
2. **Add a `parameters.design` link** in the component's stories pointing at the
   set's node URL — embeds the Figma component in Storybook's Design tab
   (`@storybook/addon-designs`).

## Service logos

Third-party service and integration marks (AWS, MLflow, PyTorch, Kubernetes,
and the rest) used across ZenML surfaces. They are static SVG assets, not
React components.

- Source of truth: `assets/service-logos/<slug>.svg`. 24x24 viewBox, full
  color. The first 105 came from the legacy ZenML Design System Figma file;
  60 of those did not meet the geometry contract below and were re-normalized,
  so they are no longer 1:1 with the legacy artwork.
- Geometry contract: 24x24 root, ink scaled so the dominant side is 20px,
  centered at (12,12), proportions preserved, colors untouched. Enforced over
  every committed asset by `src/storybook/service-logo-contract.test.ts` (see
  Enforcement above), not just by the normalizer that writes them.
- Figma: the "Service Logos" page in the Hashi Design System file holds a
  `ServiceLogo/<slug>` component for each SVG that has been built there. The
  filename slug is the naming contract, do not rename one side without the
  other. Re-normalizing an asset changes the mark, so a matching Figma
  component, if one exists, has to be rebuilt and the library republished; the 60 re-normalized legacy marks are that debt today.
- Brand marks keep their own colors. No variable bindings, no text styles,
  no recoloring. The outline-icon recolor rule above does not apply here.
  One exception: dark ink that would vanish in dark mode paints with
  `fill="currentColor"`, so it takes the text colour. A one-colour dark mark
  (GitHub, OpenAI, X, ZenML) follows it whole; a multi-colour mark (AWS,
  pandas, PyCaret) switches only its dark ink and keeps its accents, as those
  brands draw it on dark grounds. The same test file fails any asset painted
  only in a dark colour.
- Slugs are lowercase alphanumeric plus hyphens (`tray-ai`,
  `power-automate`); dots and spaces in brand names become hyphens.
- To add a logo: fetch a full-color vector of the brand mark (icon variant,
  not the wordmark), then run
  `pnpm --filter @zenml/hashi logo:normalize <raw.svg> <slug>`. The script
  measures the rendered ink with resvg, scales the dominant side to 20px,
  centers it at (12,12) inside the 24x24 frame, writes
  `assets/service-logos/<slug>.svg`, and self-verifies. `--preview out.png`
  renders a check image, `--force` overwrites an existing asset, and
  `--out-dir <dir>` retargets the write; flags parse with node's
  `util.parseArgs`, so they can sit anywhere relative to the two positionals.
  If the logo is needed in Figma, create the matching `ServiceLogo/<slug>`
  component on the Service Logos page (`figma.createNodeFromSvg` + SCALE
  constraints on all children + `figma.createComponentFromNode`, appended to
  the grid, source noted in the component description) and ask a library
  editor to republish. The `add-service-logo` skill in `.claude/skills/`
  automates the whole flow.
