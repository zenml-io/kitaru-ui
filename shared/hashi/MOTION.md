# Motion

Kaizen's motion, ported from the prototype. Values live in `src/lib/motion.ts` (`@zenml/hashi/lib/motion`), CSS uses their `--motion-*` twins in `globals.css`, and `scripts/motion/motion.mjs` replays the prototype's recorded traces against the stories. Foundations/Motion › ReplayCatalog in Storybook lists every replayed trace with the story that replays it.

Other brands are unchanged: the CSS twins are new variables, Kaizen-only transitions are scoped under `[data-app="kaizen"]`, and Tailwind's `ease-out`, `ease-in-out` and default transition keep their curves.

## Imports

Each piece is its own subpath, so an app only loads what it imports. Pieces marked "runtime" import `motion/react`; the rest are CSS or plain React.

| Import                                                                       | Exports                                                                                                                                                                                                                                                                      | Runtime | Prototype source                                                   |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| `@zenml/hashi/lib/motion`                                                    | `spring`, `dur`, `ease`, `stagger`, `wait`, `entrance`, `morph`, `slot`, `relabel`, `roll`, `hint`, `toast`, `canvas`, `elapsed`, `chartDelay`, `spin`, `press`, `reducedTransition`, `staggerDelay`, `arriveDelay`, `cascadeDelay`, `quinticOut`, `cubicBezier`, `cssTwins` | no      | `src/motion.ts`, `tokens.css`, `kz-motion.css`                     |
| `@zenml/hashi/components/MotionProvider`                                     | `MotionProvider`                                                                                                                                                                                                                                                             | yes     | `App.tsx` `MotionConfig`                                           |
| `@zenml/hashi/hooks/use-motion-preference`                                   | `useMotionPreference`, `prefersReducedMotion`, `reducedMotionAttribute`                                                                                                                                                                                                      | no      | `useReducedMotion` call sites                                      |
| `@zenml/hashi/components/MotionPresence`                                     | `MotionPresence`, `presencePresets`                                                                                                                                                                                                                                          | yes     | `Home.tsx`, `Chat.tsx`, `SidePanel.tsx`, `PanelSlot.tsx`           |
| `@zenml/hashi/components/MotionCrossfade`                                    | `MotionCrossfade`                                                                                                                                                                                                                                                            | no      | `kz-fade`, `kz-swap`                                               |
| `@zenml/hashi/lib/morph`                                                     | `captureMorph`, `readMorph`, `clearMorphs`, `morphHoldMs`                                                                                                                                                                                                                    | no      | `lib/morph.ts`, `screens/morph.ts`                                 |
| `@zenml/hashi/components/SharedElement`                                      | `useMorphIn`, `SharedElement`, `SharedElementGroup`                                                                                                                                                                                                                          | yes     | `WorkList.tsx`, chat capture sites                                 |
| `@zenml/hashi/components/PushLayout`                                         | `PushLayout`, `PushLayoutContent`, `PushLayoutEdge`, `PushLayoutSide`, `PushLayoutSlot`                                                                                                                                                                                      | yes     | `PanelSlot.tsx`, `FormSlot.tsx`, `SidePanel.tsx`, `ResizeEdge.tsx` |
| `@zenml/hashi/lib/layout-motion`                                             | `panelSize`, `clampPanelWidth`, `slotLayout`, `slotPresence`, `sidePresence`, `flipDelta`, `glideViewport`, `keepVisible`, `useElementWidth` and the rest                                                                                                                    | no      | `dag/KeepSelectedVisible.tsx`                                      |
| `@zenml/hashi/components/MotionArrival`                                      | `MotionArrival`, `MotionArrivalMark`, `chartArrivalDelay`                                                                                                                                                                                                                    | no      | `kz-motion.css`, `blocks/*`, `StepList`                            |
| `@zenml/hashi/components/RollingNumber`                                      | `RollingNumber`                                                                                                                                                                                                                                                              | no      | `RollingNumber.tsx`                                                |
| `@zenml/hashi/components/GlideHighlight`                                     | `GlideHighlight`                                                                                                                                                                                                                                                             | no      | `GlideHighlight.tsx`                                               |
| `@zenml/hashi/components/ElapsedTime`, `@zenml/hashi/hooks/use-elapsed-time` | `ElapsedTime`, `useElapsedTime`                                                                                                                                                                                                                                              | no      | `dag/nodes.tsx`, `lib/time.ts`                                     |
| `@zenml/hashi/components/MotionLabel`                                        | `MotionLabel`                                                                                                                                                                                                                                                                | yes     | `StatusPill.tsx`                                                   |
| `@zenml/hashi/components/Orb`                                                | `Orb`                                                                                                                                                                                                                                                                        | yes     | `Orb.tsx`, `orb/*`, `assets/orbs/*`                                |

The tooltip, toast and drawer tab motion lives in the existing `primitives/tooltip`, `primitives/sonner` and `primitives/tabs` (`TabsIndicator`), as Kaizen-scoped CSS.

Import `motion/react` only inside a component that needs a runtime, never from tokens, utils, decorators or plain primitives. `scripts/motion/bundle.mjs` builds small consumer apps with one production Vite config and fails if the runtime reaches an app that does not use it. On the current tree:

| Fixture                                               | Motion runtime                | JS (gzip)                         |
| ----------------------------------------------------- | ----------------------------- | --------------------------------- |
| A plain Button                                        | none                          | 70.4 KB                           |
| Stylesheet and CSS twins only                         | none                          | 58.9 KB                           |
| `lib/motion` values as inline styles                  | none                          | 59.6 KB                           |
| A Button beside a lazily loaded `motion/react` sample | lazy chunk only (260 modules) | entry 71.2 KB, lazy chunk 41.7 KB |

## Tokens

Values are copied from the prototype and never retuned. Durations, delays and stagger steps are in seconds, as a motion runtime takes them; waits and timers are in milliseconds; the CSS twins are in milliseconds. The prototype calls `ease.settle` "out" and `ease.emphasis` "inOut"; Hashi renames them so Tailwind's `ease-out` and `ease-in-out` stay as they were. The eases are also utilities: `ease-settle`, `ease-emphasis`, `ease-drawer`, `ease-glide`, `ease-roll`.

| Constant                    | Value              | CSS twin                           | CSS value                        |
| --------------------------- | ------------------ | ---------------------------------- | -------------------------------- |
| `dur.press`                 | 0.1                | `--motion-press`                   | `100ms`                          |
| `dur.feedback`              | 0.15               | `--motion-feedback`                | `150ms`                          |
| `dur.enter`                 | 0.3                | `--motion-enter`                   | `300ms`                          |
| `dur.fadeUp`                | 0.28               | `--motion-fade-up`                 | `280ms`                          |
| `dur.settle`                | 0.42               | `--motion-settle`                  | `420ms`                          |
| `dur.roll`                  | 0.35               | `--motion-roll`                    | `350ms`                          |
| `dur.glide`                 | 0.2                | `--motion-glide`                   | `200ms`                          |
| `dur.reduced`               | 0.15               | `--motion-reduced`                 | `150ms`                          |
| `dur.exitFactor`            | 0.7                | `--motion-exit-factor`             | `0.7`                            |
| `ease.settle`               | [0.22, 1, 0.36, 1] | `--motion-ease-settle`             | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `ease.emphasis`             | [0.65, 0, 0.35, 1] | `--motion-ease-emphasis`           | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `ease.drawer`               | [0.32, 0.72, 0, 1] | `--motion-ease-drawer`             | `cubic-bezier(0.32, 0.72, 0, 1)` |
| `ease.glide`                | [0.23, 1, 0.32, 1] | `--motion-ease-glide`              | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `ease.roll`                 | [0.4, 0, 0.2, 1]   | `--motion-ease-roll`               | `cubic-bezier(0.4, 0, 0.2, 1)`   |
| `spring.settle.stiffness`   | 170                | `--motion-spring-settle-stiffness` | `170`                            |
| `spring.settle.damping`     | 26                 | `--motion-spring-settle-damping`   | `26`                             |
| `spring.snappy.stiffness`   | 380                | `--motion-spring-snappy-stiffness` | `380`                            |
| `spring.snappy.damping`     | 26                 | `--motion-spring-snappy-damping`   | `26`                             |
| `spring.gentle.stiffness`   | 90                 | `--motion-spring-gentle-stiffness` | `90`                             |
| `spring.gentle.damping`     | 19                 | `--motion-spring-gentle-damping`   | `19`                             |
| `spring.bouncy.stiffness`   | 300                | `--motion-spring-bouncy-stiffness` | `300`                            |
| `spring.bouncy.damping`     | 16                 | `--motion-spring-bouncy-damping`   | `16`                             |
| `stagger.row`               | 0.03               | `--motion-stagger-row`             | `30ms`                           |
| `stagger.block`             | 0.07               | `--motion-stagger-block`           | `70ms`                           |
| `stagger.max`               | 12                 | `--motion-stagger-max`             | `12`                             |
| `wait.skeleton`             | 150                | `--motion-wait-skeleton`           | `150ms`                          |
| `wait.skeletonFade`         | 200                | `--motion-wait-skeleton-fade`      | `200ms`                          |
| `wait.pendingMax`           | 700                | `--motion-wait-pending-max`        | `700ms`                          |
| `wait.workingLabel`         | 1000               | `--motion-wait-working-label`      | `1000ms`                         |
| `entrance.blur`             | 4                  | `--motion-blur`                    | `4px`                            |
| `entrance.rise`             | 6                  | `--motion-rise`                    | `6px`                            |
| `entrance.blurIn`           | 0.3                | `--motion-blur-in`                 | `300ms`                          |
| `entrance.markDraw`         | 1.8                | `--motion-mark-draw`               | `1800ms`                         |
| `entrance.arrive.duration`  | 0.42               | `--motion-arrive`                  | `420ms`                          |
| `entrance.arrive.step`      | 0.07               | `--motion-arrive-step`             | `70ms`                           |
| `entrance.arrive.cap`       | 5                  | `--motion-arrive-cap`              | `5`                              |
| `entrance.cascade.duration` | 0.28               | `--motion-cascade`                 | `280ms`                          |
| `entrance.cascade.step`     | 0.03               | `--motion-cascade-step`            | `30ms`                           |
| `entrance.cascade.cap`      | 8                  | `--motion-cascade-cap`             | `8`                              |
| `entrance.swap`             | 0.22               | `--motion-swap`                    | `220ms`                          |
| `entrance.grow`             | 0.52               | `--motion-grow`                    | `520ms`                          |
| `entrance.pop`              | 0.28               | `--motion-pop`                     | `280ms`                          |
| `entrance.popScale`         | 0.4                | `--motion-pop-scale`               | `0.4`                            |
| `entrance.drawX`            | 0.7                | `--motion-draw-x`                  | `700ms`                          |
| `entrance.fade`             | 0.2                | `--motion-fade`                    | `200ms`                          |
| `slot.offset`               | 24                 | `--motion-slot-offset`             | `24px`                           |
| `slot.enter`                | 0.18               | `--motion-slot-enter`              | `180ms`                          |
| `slot.exit`                 | 0.14               | `--motion-slot-exit`               | `140ms`                          |
| `relabel.rise`              | 4                  | `--motion-relabel-rise`            | `4px`                            |
| `hint.scale`                | 0.97               | `--motion-hint-scale`              | `0.97`                           |
| `dialog.scale`              | 0.98               | `--motion-dialog-scale`            | `0.98`                           |

Values with no CSS use:

| Constant                         | Value |
| -------------------------------- | ----- |
| `press.button`                   | 0.98  |
| `press.card`                     | 0.99  |
| `morph.freshMs`                  | 1500  |
| `morph.childFade.delay`          | 0.14  |
| `morph.childFade.duration`       | 0.18  |
| `roll.cleanupMs`                 | 400   |
| `hint.delayMs`                   | 300   |
| `hint.offset`                    | 6     |
| `hint.collisionPadding`          | 8     |
| `toast.lifetimeMs`               | 6000  |
| `canvas.glideMs`                 | 360   |
| `canvas.zoomMs`                  | 150   |
| `canvas.fitMs`                   | 200   |
| `elapsed.intervalMs`             | 1000  |
| `spin.running`                   | 5     |
| `spin.spinner`                   | 1     |
| `entrance.fadeUp`                | 0.28  |
| `entrance.settle`                | 0.42  |
| `chartDelay.replayGrid.base`     | 0     |
| `chartDelay.replayGrid.step`     | 12    |
| `chartDelay.sessionStrip.base`   | 200   |
| `chartDelay.sessionStrip.step`   | 40    |
| `chartDelay.spendChange.base`    | 200   |
| `chartDelay.spendChange.step`    | 60    |
| `chartDelay.versionBars.base`    | 200   |
| `chartDelay.versionBars.step`    | 60    |
| `chartDelay.driftHistogram.base` | 150   |
| `chartDelay.driftHistogram.step` | 35    |

`src/storybook/motion-twins.test.ts` checks that `globals.css` holds every twin and that both tables above match the constants.

## Reduced motion

Kaizen reduces motion when the OS asks for it or when a page toggle sets `data-reduced-motion` on `<html>`. Mount `MotionProvider` once around a Kaizen screen: it passes that preference to motion/react, so transforms and layout changes jump while opacity keeps its timing, as the prototype's `MotionConfig reducedMotion="user"` does.

- Shared-element morphs become a 150 ms linear crossfade (`reducedTransition`).
- Orb loops stop; state changes crossfade.
- Rolling numbers, the tab underline and the glide highlight jump.
- Tooltips fade without scaling. Toasts appear without a transition, as Sonner does.
- As in the prototype, fold chevrons keep turning and the canvas glide keeps its 360 ms pan.

CSS motion follows both too: `globals.css` redefines Tailwind's `motion-reduce` and `motion-safe` variants to match the toggle as well as the media query, and the motion blocks in `globals.css` use `@variant motion-reduce`. Use those instead of a bare `@media (prefers-reduced-motion)`.

## Replays

`scripts/motion/manifest.mjs` lists each trace: the prototype recording it compares against, the story and interaction that replay it in Hashi, and its probe. `motion.mjs` replays every trace in normal and reduced motion and compares box, size and opacity per frame within the recording's own repeat noise. Its `frames` command checks frame pacing at 1440 and 400 px. Traces whose recording stalls unpredictably are judged on the settled frame plus a probe of the live animation's exact duration, easing and offsets (`highNoise` in the manifest). Commands and options are in the script's header.

The recordings are in `kaizen-baselines/design-reference-v1/motion` (28 transitions, each with a reduced twin). Interactions the recording never captured are recorded with `motion.mjs source <id>` into `design-reference-v1-extra/motion`. Frame fixtures (`frameFixtures`) have no recording and only get the pacing check. The prototype's route probe (`navprobe`) covers app navigation, which Hashi has no equivalent for.

`scripts/motion/bundle.mjs` is the tree-shaking check described under Imports.

## Orb art

The static orb matrix is pixel-checked against the prototype's exported SVGs: 45 of 45 match.

## Intended differences

The replays found these differences from the prototype and accept them:

- Start latency. The prototype does more render work between a press and its first changed frame, so a lighter Hashi fixture starts earlier. Each manifest entry names its offset, and replays wait that long or align per label.
- Stalls. Where the prototype blocks the main thread for 33 ms or more (home-to-chat, session-next, form-panel-in and -out, verdict-answer, panel-resize-drag, panel-hide, orb-success, tooltip-in, arrival-live-blocks, merge-chip), Hashi may drop one frame at the same point. Every such frame is shorter than the prototype's own stall there.
- Retarget timing. The prototype stalls 49 ms at rapid-number-retarget's second press, so the point where the roll restarts moves by several frames between runs. That trace is judged on its settled frame plus a probe that the second press restarts the roll.
- Properties outside transform and opacity stay as in the source: the morph's background color, and the glide highlight's top and height.
- Under reduced motion, the drawer slot's mount frame keeps its 24 px offset at opacity 0, so nothing visible slides.
- A rolling number always rolls its first change. The prototype skips that roll when a render stall batches the start position with the shift, as on the flag.
