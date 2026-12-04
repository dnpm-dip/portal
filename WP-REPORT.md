# W8-fix: MTB similarity mapping, availability and accessibility

## Changes

- Added a populated G1.9 case for each metric fixture with pairwise distinct overview and best-response counts. Complete label-to-value maps assert all ten displayed values. Original fixture, zero-hit and null-overview cases remain.
- Added full eight-field label-to-value assertions for the first contract result summary, both with its original null site and with `Musterlingen`. They cover age with unit, diagnosis, recommendation, `m1A` evidence and dated best response. Contract fixtures remain unchanged.
- Applied Decision 47: after `ensureConfig`, only availability `no` blocks the workspace. Config 500 mounts the actual workspace and displays `Konfiguration konnte nicht geladen werden.`; config 403/404 displays `Funktion nicht verfügbar` without loading a patient.
- Kept the original parameterized 403/404 test unchanged. Added config 500 and loading-to-403 tests; the latter checks that exactly one status container survives the transition and contains an unavailable heading. Existing success coverage still asserts one config request. Config 500 makes exactly two requests (page probe and workspace load probe); the shared retry loop repeats only HTTP 503.
- Named definition lists now have `role="group"`. Added a visible `Bestes Ansprechen` heading and the age unit `Jahre`, preserving the dash for null ages. New mapping selectors use role or `data-testid` to locate the relevant container.

## Mutation evidence

Each mutation was applied independently to production source, followed by the full `npm run test --workspace=packages/mtb` suite, then restored in a `finally` block. All four commands exited 1 because the mapping assertions failed:

| Mutation | Failed | Passed | Detecting cases |
| --- | ---: | ---: | --- |
| Swap `therapyStarted` / `evaluable` | 2 | 112 | Distinct label maps for default and toy fixtures |
| Swap `withRecommendation` / `responders` | 2 | 112 | Distinct label maps for default and toy fixtures |
| Replace `levelOfEvidence` with null | 2 | 112 | Full first-row summary maps with null and populated site |
| Replace `managingSite` with null | 1 | 113 | Full first-row summary map with `Musterlingen` |

Restored source subsequently passed all 114 tests (12 files), up from 108.

## Verification

Node v26.14.0; all required commands exited 0:

| Command | Result |
| --- | --- |
| `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue` | 3 tasks succeeded |
| `npx nuxt-module-build prepare` in `packages/mtb` | Nuxt types generated |
| `npm run test --workspace=packages/mtb` | 12 files, 114 tests passed, including a final run after restoring mutations |
| `npx nx run-many -t build --projects=@dnpm-dip/mtb` | 5 dependency-ordered tasks succeeded |
| `npx eslint packages/mtb` | No findings after formatting fixes |
| `git diff --check` | No whitespace errors |

Reviewed every `aria-label` occurrence under `packages/mtb/src`: the summary and response lists have group roles, the named section has the implicit region role, and remaining labels belong to buttons (`VCButton`). `remove-aria-label` props are labels passed to sorting controls, not names on generic elements. No generic or unnamed-role host carries an `aria-label`.

## Decisions, deviations and open points

- Initial worktree was clean on `similarity-mtb`; changes are limited to five files under `packages/mtb/` and this report. No dependencies, release metadata or contract fixtures changed. No push or GitHub access occurred.
- Decision 47 and the current addendum 8 agree, resolving the older review contradiction without a document deviation. HTTP 500 does not receive the HTTP 503 retry delay; the two-request assertion follows the actual shared store implementation.
- The explicit W8-fix scope overrides the general instruction to mirror MTB changes into RD. This branch has no RD similarity components; W11-fix owns the parallel change. No shared-package or portal-shell change was necessary for review item 3.
- Optional date localization was left unchanged (ISO dates). All required review item 3 changes are implemented inside MTB.
- No implementation items remain open. Integrated browser/axe validation (G2.13) and viewport fit (G2.11) remain integration checks; this work verifies source roles and component behavior without claiming a browser audit.
- The report and implementation are committed together; the post-commit status check confirms a clean working tree.
