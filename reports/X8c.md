# Similarity workspace corrections

## Changes by deliverable

1. **Availability (X8a-1, X8b-1):** configuration probes distinguish enabled, not enabled (403/404 or incompatible configuration), and temporarily unreachable. Both failure states hide list entries without further list probes. Workspace loads discard the transient cache, retain the five one-second 503 retries, display “gerade nicht erreichbar” on exhaustion, and recover through “Erneut versuchen”. Unauthenticated and superseded responses are not cached; an older probe cannot overwrite or remove a newer probe. Restored the server-error page expectations and request counts, including successful recovery in both modules. Tests cover 400/403/404/500/503, 502, network failure, timeout, 401, incompatible contracts, overlapping probes and cancellation during backoff.
2. **Modality alignment (X8b-2):** followed the review's final Verification verdict: the public aggregator interface remains unchanged and its contributions follow descriptor modality order. Documented that rule and removed the redundant map rewrite in rerank; its existing id lookup and the corrected fallback preserve row modality order. Retained the reversed-pool-entry regression, with unequal weights and contributions. The earlier report overstated the rerank change: the substantive correction was in fallback aggregation; no interface change is made here.
3. **Visible accessible values (X8a Verification M1):** rank score, modality contribution, missing-evidence reason and preset label are visible text with additional title tooltips. Modality names precede their values and explanations. Removed the hidden duplicate explanation instead of adding a second accessible copy. Tests check visible text, tooltips, reading order and slider value text.
4. **No preset (X8a-7):** aria-valuetext appends the preset description only when one exists. Corrected the existing unknown-option regression.
5. **Empty warnings (X8a-4):** the labelled hints list renders only when warnings exist; tested its absence with empty view and result warnings.
6. **Return labels (X8b-3):** both modules label patient records “Zum Patienten”, query patient lists “Zur Trefferliste”, and other accepted query destinations “Zur Suche”. URL normalisation and origin/module restrictions are retained.
7. **Navigation coverage (X8b-4 and both missed navigation tests):** local NuxtLink stubs render links found by role. Both page suites cover script URLs, data URLs, protocol-relative URLs, both backslash forms, external origins, cross-module paths and traversal. Each mounts the actual workspace with record/list return paths and without from, checking label and href. The shared workspace-header test also checks a link by role.
8. **Request helpers (X8b-6):** STRING_LIST normalisation has one implementation, shared by effective profiles and request baselines. The search builder has one signature; the explicitly typed explanation builder supplies required canonical featureStates. Existing preset/default baseline and byte-for-byte explanation regressions remain the behavioural coverage.
9. **Test quality (X8a-2/5/6, X8b-5):** overflow assertions await the render; the scroll-only test no longer claims focus or pins a section; removed the stylesheet-recompilation test and its undeclared compiler import. Removed duplicate 404 tests, moved the MTB compact-size test beside existing entry coverage, and retained the RD compact-size test. Existing 403/404 entry tests remain.

## Regression evidence

- Reversing this correction's Vue and page source changes while retaining the tests produced 15 failing Vue cases, four failing MTB page cases and five failing RD page cases. Restored sources pass.
- Restoring the original fixed 52-pixel overflow threshold produced one failure in the corrected expansion test. Restoring the original fallback aggregator produced one failure in the reversed-modality test. Both mutations were reverted.
- Removing each page's back-label binding produced two failures per module (patient record and patient list); the default-search case still passed. Both bindings were restored.
- The helper extraction and signature simplification preserve existing behaviour; their coverage is the existing normalised baseline and explanation-request tests. The security cases extend coverage of already correct normalisation, rather than changing the accepted origin policy.

## Verification

All commands used the sourced harness environment. Final runs passed:

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`: 3/3 projects.
- `npx nuxt-module-build prepare` in mtb, rd and admin: 3/3 preparations.
- `npx nx run-many -t test --output-style=static`: 7/7 packages, 89 files, 1,048 tests; HTTP type tests reported no errors.
- `npm run build`: 9/9 projects, including production bundling and Nuxt typechecking.
- `npm run lint`: zero errors, five one-component-per-file warnings in test files with local link stubs and mount wrappers.

| Package | Passing files | Passing tests |
| --- | ---: | ---: |
| kit | 8 | 63 |
| http-kit | 20 | 187 |
| vue | 28 | 468 |
| mtb | 12 | 141 |
| rd | 15 | 168 |
| admin | 4 | 15 |
| portal | 2 | 6 |
| Total | 89 | 1,048 |

An initial run exposed an additional obsolete 401-cache expectation, which was corrected. A build run concurrently with tests temporarily removed generated declarations; the final suite ran after builds completed. The production typecheck also required a default for the possibly undefined first path segment; both modules now supply it. These intermediate failures are resolved.

## Interpretations and open points

- The initial worktree was clean. Only permitted source paths, their tests and this report changed. No push, GitHub access or publishLocal was performed.
- The final review verdict for X8b-2 takes precedence over adding modality ids to the decided aggregator return type. The reversed-entry regression already detects the original fallback defect; this correction documents the rule and removes churn.
- The explicit deliverable requesting a single request-builder signature is met while keeping the required explanation-request type. This does not treat the review's refuted overload criticism as a runtime defect.
- This report supersedes the earlier report's statement that transient-failure recovery was preserved: it was broken and is restored here. Transient failures remain cached for lists, while workspace loads retry them.
- X8a-3 dead props remain for the later package. Deferred decisions remain unchanged: zod, kit placement, store I/O, script setup, the share bar and the undefined evidence grade.
- Four package-scoped commits are used (kit, mtb, rd, vue); the report accompanies the vue commit. Historical commits are not rewritten.
- No requested functional correction remains open. Verification uses happy-dom and fake HTTP clients; no manual browser or assistive-technology session was performed. The post-commit worktree is checked for an empty `git status --short`.
