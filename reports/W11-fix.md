# W11-fix: RD availability, accessibility and regression coverage

Implemented the W11-fix gate items and RD review items 2–5 on `similarity-rd`. The initial working tree was clean. Changes are confined to `packages/rd/` and this report.

## Changes

- The similarity page awaits `ensureConfig` and mounts the workspace whenever `availability.RD !== 'no'`, following Decision 47 and amended addendum 8. Config 500 now shows the workspace message “Konfiguration konnte nicht geladen werden.”; config 403/404 shows “Funktion nicht verfügbar”. The original 404 test is unchanged. The 500 test asserts two config requests (page probe plus workspace load; the store retries only 503), while successful loading and permanent failures assert one config request.
- Added `role="group"` to both summary states and the overview detail group. Names now belong to nameable roles. Tests select named groups by role and the overview section by `data-testid`; the named section retains its implicit region role. The existing labelled match-row control renders a button.
- Removed the overview's duplicate checked/eligible/returned counts, retaining its `counts` prop for the workspace slot contract. The status bar remains responsible for transport counts and unknown-count placeholders.
- Diagnosis systems display as “Orphanet”, “ICD-10-GM” and “Alpha-ID-SE”, covered individually by tests. These adapter enums are independent of metric ids.
- Replaced the loose dash-count assertion with per-fact expectations. Added independent null-placeholder cases for age band, managing site, verification status, diagnoses and genes.
- Moved the existing transport test unchanged to `test/unit/core/http-client.spec.ts`. Added first-search preset assertions for the fixture default and a synthetic server-selected preset, plus the record back-link assertion in all five record G1.10 cases.

## Verification

| Check | Result |
|---|---|
| `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue` | 3 tasks succeeded |
| `npx nuxt-module-build prepare` in `packages/rd` | Types generated |
| `npm run test --workspace=packages/rd` | 15 files, 140 tests passed (previously 14 files, 129 tests) |
| `npx nx run-many -t build --projects=@dnpm-dip/rd` | 5 dependency-ordered tasks succeeded |
| `npx eslint packages/rd` | Passed, no findings |
| Five independent placeholder-removal mutations | All 5 rejected by their respective individual-fact tests; original source restored |
| Vue-template AST audit of every `aria-label` in `packages/rd/src` | 5 checked: 3 explicit groups, 1 named section/region, 1 button; none on a generic or unnamed role |
| Contract fixture comparison | All 3 fixtures byte-identical to docs examples |
| `git diff --check` and modified/untracked path audit | Passed; only authorized paths changed |

The full 140-test suite was rerun after restoring the temporary mutations. ESLint initially reported formatting issues in the new tests; these were corrected before the successful check. No dependencies or version files changed. No push or GitHub access was performed.

## Decisions, deviations and open points

- No deviation from the binding documents: Decision 47 and the already amended addendum 8 resolve the availability contradiction in the older review.
- Null placeholders are tested for all five nullable RD facts; sex and vital status are required coded objects in contract 2.7.
- The shared entry button's repeated accessible name belongs to `packages/vue/` and remains outside this package's authorized scope (RD review's open question). Browser/axe G2 integration remains with W12.
- As recorded by the gate, integration must retain both RD and MTB reports and include W8's shared logout reset. Neither integration-owned change is made here.
- All requested W11-fix changes are complete. The final commit contains this report; the working tree is checked clean after commit.
