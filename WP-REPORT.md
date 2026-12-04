# W15: similarity workspace layout and accessibility

Implemented on portal branch `similarity`; both repositories were clean at the
start. The previous root report is preserved byte for byte as
`reports/W2-merge-portal.md`.

## Changes

- Desktop workspace: sticky 24 rem controls column from 1280 px, patient content
  alongside it, document and keyboard order preserved. Smaller screens put the
  controls in the initially closed “Profil anpassen” disclosure.
- Compact index band with full details, one wrapping feature flow with a two-line
  disclosure, status counts/settings/legend together, compact adapter overview,
  and result cards with compact summaries, modality bars and abbreviated explanations.
- All four adapter components accept `variant`, defaulting to `full`; compact
  content retains every fact and null placeholder, with full text in `title`.
  Typed slot scopes carry compact/full variants through lists and comparison.
- Equaliser segments are inert, hidden spans. Their slider handles pointer and
  keyboard input. Radar names have the distinct “Radar:” prefix. Definition lists
  have no role; the best-response heading labels its section with a unique id.
  Both pages keep one status landmark and a heading during loading/unavailability;
  RD has the neutral invalid-summary placeholder. Configuration loading says
  “Wird geladen …”.
- Tone text blends with the theme foreground for readable light/dark contrast;
  muted text and small headings use the workspace foreground. Theme files and
  modality bar colours are unchanged.
- G1 coverage retained and extended for compact facts/nulls, slot variants,
  disclosure toggling, inert slider segments, radar names and the RD status node.
- Separate integration-repository changes strengthen G2.11/A1–A4, require axe,
  name the comparison dialog, cover dark contrast for both use cases, and collect
  portable screenshots, measurements and accessibility results.

The store, transport forms, descriptor ids, recordings and dependency manifests
are unchanged. No gateway capture, GitHub access or push was needed.

## Portal verification

Sourced `harness/env.sh` before running tools (Node 26). All commands below passed:

| Check | Result |
| --- | --- |
| `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue` | 3 projects passed |
| `npx nuxt-module-build prepare` in mtb, rd and admin | All 3 passed |
| `npx nx run-many -t test` | 738 tests, all passed: kit 51, http-kit 172, vue 227, mtb 120, rd 147, admin 15, portal 6 |
| `npm run build` | All 9 build targets passed, including Nuxt type checking |
| `npm run lint` | Passed |
| Source scan for `<dl ... role=...>` in `packages/*/src` | No matches |
| Archived report compared with `d8c9bbf7:WP-REPORT.md` | Byte-identical |

During development, the first build exposed widened slot types; explicit typed
slot scopes fixed them. Browser iterations guided spacing changes and a selector
that matched hidden legend text. Final results below supersede those iterations.

Inspecting axe's raw results also found a silent contrast-rule error in the
lockfile's axe-core 4.10.3: Chromium serialises neutral colours with hue `none`.
The test helper normalises only zero-chroma hue to the equivalent `0` in axe's
in-memory parser. Three Node tests protect that step, the parser marker is
version-guarded, rule errors fail, and dark contrast must have an actual pass.
No page styles or axe rules are changed by the helper. Hatching is beside text, so its gradient does not prevent automatic contrast assessment. The working checker then
exposed the tone/muted-text contrast defects fixed above.

Axe's partial-overlap findings for wrapped RD dialog diagnosis lists are retained
in the evidence and resolved by an additional browser-computed contrast check
(opaque colours, no gradients/translucency, fully inside the dialog, ≥4.5:1).
Dark-theme checks require zero incomplete findings. No violation is suppressed.

## Decisions and scope

At narrow widths controls start closed and remain user-toggleable. At desktop
width they open automatically; resizing across the breakpoint updates that state.
Compact text retains full accessible content and titles; additional explanation
items are counted with “+n” and available in full in the comparison dialog.

The brief both limits the integration repository to `e2e/` and asks to edit its
root `INTEGRATION-REPORT.md`. The directory restriction takes precedence here:
the exact root-report update is provided as `e2e/INTEGRATION-REPORT.patch`, and
current G2 results live in `e2e/REPORT.md`. Applying that patch to the root report
is the sole handoff item outside the authorized paths. No other design deviation
is intended.

## Browser verification and evidence

`npm ci` in `similarity-it/e2e` passed. The full prescribed Chromium replay on
2026-12-04 passed in 172.3 s: **35 PASS, 12 capability SKIP, 0 FAIL**, no expected
failure annotations, retries, flaky outcomes or stub misses/errors. Recordings
were unchanged and no gateway was started. Node smoke/compatibility tests: 5 PASS.

| Browser check | Result |
| --- | --- |
| G2.11 / A1–A2, both use cases, default and gene-Jaccard metrics | 3 complete rows; all presets/towers visible; every row 114.80 px |
| G2.11 / A1–A2, both opaque top-k metrics | 5 complete rows; every row 84.80 px |
| G2.4 / A3, both default metrics | 3 complete rows after the weight change, no scrolling and no new request |
| G2.11 / A4, both use cases at 390 px | No horizontal scroll; controls closed |
| G2.12 and G2.13 | 14 axe scans, no violations or rule errors; both dark scans complete with actual contrast passes |
| Wrapped RD toy-dialog lists | 10 supplementary measurements; minimum contrast 14.99:1; original axe overlap findings retained |

Updated `e2e/evidence/replay.json`, all six viewport screenshots, both dark
screenshots, six comparison screenshots and both mobile screenshots are committed
in the integration repository, alongside its updated report and root-report patch.
The legacy W12b capture evidence remains historical. Ports 3000, 4010, 9000 and
9001 were checked closed after replay; the run left no owned servers running.

Both worktrees are committed and clean after verification. The only open handoff
is applying the root integration-report patch outside this package's allowed scope.
