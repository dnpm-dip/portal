# DF7 — zero-threshold pool lists

Implemented on branch `similarity`; the starting worktree was clean. The
previous root report is preserved unchanged in `reports/W15-fix2.md`.

## Changes

- `weightedSumAggregator.needsRequery` excludes exactly `tau === 0` lists
  from the excessive-tie check. Positive thresholds and null thresholds
  retain their previous behavior. Bound arithmetic, relevance checks,
  score-key equality, short-list checks and blocking conditions are unchanged.
- Added seven regression cases: the compact structural data from JSON
  Contract v0.3 section 5.4 with an injected overflow of 299; a constructed
  ten-candidate universe with six relevant candidates outside its four-row
  union pool in both LABEL and SCORE modes; and overflowing positive or
  null thresholds, including the smallest positive number.
- The constructed pool comprises the old top-score list and two top-modality
  lists of size three. Changing weights changes the visible order from
  `a,b,c` to `b,c,a`, identical to independent full-universe ordering and
  full recomputation. Equality with the bound and insufficient pool rows
  still require a request.
- Existing rerank tests are unchanged. The existing overflow boundary test
  now uses a positive threshold, preserving its original purpose under the
  amended rule. Production code remains framework-free and names no metric,
  parameter, modality, preset or label id (D4).

## Binding-document decision

Decisions 57 and Compact-Rows v0.3's final-review addendum item 3 override
the unconditional overflow wording in JSON Contract v0.3 section 3.6 and
Design-Addendum section 6.2. Null still means one, so only an exact zero
gets the exception. No other ambiguity required a decision. The contract
example test transcribes only kit's structural fields and injects overflow
to exercise this regression; the constructed universe supplies a coherent
truncated-pool scenario with actual outside candidates. No live server was
needed: ordering is checked against independent scoring of the full universe.

## Verification

- Baseline `npm run test --workspace=packages/kit`: 7 files, 54 tests passed.
- After the change, the same command: 8 files, 61 tests passed (seven added).
  The three zero-threshold cases failed against the original overflow rule.
- `npx nx run-many -t build --projects=@dnpm-dip/kit`: passed, one task.
- `npx eslint packages/kit`: passed without warnings or errors.
- `git diff --check`: passed. Reviewed the production diff and checked for
  framework imports and metric-specific ids; none were introduced.
- The archived previous report was compared byte-for-byte with `HEAD`'s
  original root report. Only the brief's allowed paths changed. Final
  `git status --short` is checked after committing this report and code.

No open implementation points. No push or GitHub access was performed.
