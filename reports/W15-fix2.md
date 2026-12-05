# W15-fix2 — sticky workspace controls and review fixes

Implemented all four portal items from `reviews/Wave4-gate.md` section 2.
The starting worktree was clean on branch `similarity`. The previous root
report is preserved byte-for-byte as `reports/D56-fix.md`.

## Changes

- Changed only `.page-content`'s `overflow-x: hidden` to `overflow-x: clip`
  in the theme, following amended Workspace-Layout rule 1. The workspace's
  sticky top offset, maximum height and `overflow-y: auto` remain in place,
  as do the controls' native keyboard interaction and document order.
- Moved the status bar's polite live region to a wrapper of the counts and
  state texts. Minimum-label select, result-count input and legend disclosure
  are outside it, in the wrapping status row allowed by amended rule 6.
- Added one modality-control filter used by disclosure visibility, rendered
  controls and summary choices. It excludes weight steps, STRING_LIST and
  non-USER parameters. Modalities without such controls have no disclosure.
- Moved the RD zero-hit branch ahead of the compact branch, matching MTB.
  Both variants show “Keine Treffer” instead of a populated overview.

## Verification

- Confirmed `@dnpm-dip/theme` with `npx nx show projects`.
- Required targeted kit/http-kit/vue/theme build: 4 tasks succeeded.
- `npx nuxt-module-build prepare` in mtb, rd and admin: all three passed.
- `npx nx run-many -t test --output-style=static`: 85 files, 941 tests passed.
  No package count is below the previous report (934 tests total).

| Package | Files | Tests | Previous tests |
| --- | ---: | ---: | ---: |
| kit | 7 | 54 | 54 |
| http-kit | 20 | 187 | 187 |
| vue | 25 | 411 | 405 |
| mtb | 12 | 120 | 120 |
| rd | 15 | 148 | 147 |
| admin | 4 | 15 | 15 |
| portal | 2 | 6 | 6 |

- New G1 assertions cover all five descriptor fixtures: each status select,
  input and disclosure has no `[aria-live]` ancestor, while counts and loading
  state text remain in the polite region. The RD default descriptor test
  asserts that the diagnosis tower has a slider but no empty disclosure.
- RD zero-hit coverage now checks both full and compact variants, including
  the status text and absence of overview detail groups.
- `npm run build`: all nine build tasks passed, including portal build and
  type checking. `npm run lint`: zero problems after correcting test formatting.
- `git diff --check` passed; the archived report matches the previous root
  report byte-for-byte. All changes are committed; final status is clean.
- Ancestor-style review: the similarity pages render the workspace directly
  through the default layout. The controls' ancestor chain includes
  `.similarity-layout`, the workspace main, `.page-content`, `.page-wrapper`,
  `#app` and the Nuxt shell.
  None besides the repaired `.page-content` defines scrolling overflow. The
  sidebar's mobile `overflow: hidden` belongs to a sibling, not an ancestor.

## Decisions and open points

- The brief explicitly defers GUI verification until the v0.3 recordings are
  replaced. No Playwright, GUI screenshots or browser geometry claims are
  included here. Sticky positioning, final-control visibility and horizontal
  overflow on the other portal pages remain for that later GUI suite.
- No open implementation points; the four changes remain descriptor-driven.
