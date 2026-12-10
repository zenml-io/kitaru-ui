# @zenml/hashi — agent rules

Full contributor doc: `CONTRIBUTING.md` (read it before adding or changing a
component). Before any UI, styling or component change, read `DESIGN.md`
(design rules for the Kaizen theme: palette, charts, type, motion, panels, tables)
and finish with its "Before calling it done" list. The non-negotiables:

Before building or debugging a part, read `docs/ui-traps.md` (Base UI, Tailwind, CSS and browser-verification traps).

1. **Every component lives in its own folder: `<Name>/<Name>.tsx` +
   `<Name>.stories.tsx`, same folder, same basename**
   (`src/primitives/<name>/`, `src/components/<Name>/` — every folder sits
   directly under its root; nested family directories are not supported,
   group related components via Storybook titles like
   `Components/Timeline/<Name>` instead —
   `src/storybook/folder-layout.test.ts` guards the shape).
   `npx shadcn add <c>` writes flat — move the file into its
   own folder after. Editor auto-import won't suggest hashi subpaths for new
   code; type the specifier manually.
2. **Every component ships as source + stories.** `<Name>.stories.tsx` is
   CI-enforced by the story-coverage gate. A Figma build in the "Hashi Design
   System" file (`IZhfgAOIPjDObsCtpFKhRY`) is optional; if you make one,
   follow "Figma library" in `CONTRIBUTING.md` and link its node in the
   stories' `parameters.design`. There is no Code Connect.
3. **Prop or visual changes update the stories in the same PR.** A stale
   story is a lying spec.
4. **Gates before done:** `pnpm --filter @zenml/hashi typecheck`,
   `pnpm --filter @zenml/hashi exec vitest run --project unit` (the
   story-coverage and folder-layout guards), the `*.browser.spec.tsx` files
   for the parts you changed, `oxfmt --check` on changed files.
