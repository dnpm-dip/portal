# PS1 — portal fixtures follow the server texts

Implemented on branch `similarity`; the starting worktree was clean.
The previous root report is preserved byte-for-byte as `reports/G3.md`.
Sourced `/ceph/ibmi/abi/oliver/AI/DIP/dip-sim/harness/env.sh` before commands.

## Changes and decisions

Updated 24 fixture copies: the MTB and RD config, index-patient, search-result
and explanation-result examples in `http-kit` and `vue`, the four MTB examples
in `mtb`, and the four RD examples in `rd`. These now include the revised
descriptor texts, legends, feature displays, fact/note texts and candidate-level
rating reasons. The five other contract examples already matched exactly.

Applied the precedence in Decisions 52–57 and both Compact-Rows addenda.
In particular, the final addendum's item 7 and JSON-Contract section 4 make
the 2026-12-05 texts authoritative over older descriptor wording.
Copied the docs examples exactly, without independently rewriting their texts
or synthesizing warnings absent from them. The external generated fixtures
are checked separately by the required HTTP test command.

No production source changes were necessary. All eight derived fixture files
(`unseen-total`, `unseen-empty` and their explanation results in `http-kit`
and `vue`) remain unchanged. No schema, scoring rule or descriptor version
was changed. No push or GitHub access was performed.

## Every changed assertion

One assertion changed, in `packages/vue/test/unit/similarity/polish.spec.ts`,
test `renders informational notes without an unsupported Unicode marker`:
`expect(wrapper.get('[data-tone=INFO]').text()).toBe(...)` now expects
`Entität passt (gleicher Code oder gleicher Dreisteller).` instead of
`Entität konkordant`. Its supplied synthetic note uses the same exact new
`ENTITY_CONCORDANT` text. Other text assertions already read the fixtures
or descriptor values dynamically and needed no changes.

## Verification

Node v26.14.0. All commands below ran in this worktree with the harness
environment sourced.

- `cmp` passed for all 35 contract-example copies: 13 in `http-kit`, 13 in
  `vue`, 5 in `mtb`, 4 in `rd`; all thirteen example names are covered.
  Eight derived fixtures have no diff against the starting commit.
- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`:
  passed, three tasks.
- `npx nuxt-module-build prepare` in `packages/mtb`, `packages/rd` and
  `packages/admin`: passed separately in all three directories.
- `npx nx run-many -t test`: passed, seven packages. Repeated with
  `--output-style=static` after the assertion edit; all seven tasks executed
  without cache hits and passed with the counts below.
- `SIMILARITY_FIXTURES_EXTRA=/ceph/ibmi/abi/oliver/AI/DIP/dip-sim/repos/similarity/fixtures npm run test --workspace=packages/http-kit`:
  passed, 20 files, 210 tests, no type errors (23 more tests than the local run).
- `npm run lint`: passed.
- Archived G3 report compared byte-for-byte with the starting root report.
- `npm run build`: passed, all nine build tasks succeeded.
- `git diff --check`: passed; changed-path audit confirms only the authorized
  fixtures, the one test, reports and this root report changed.
- Final `git status --short` is checked after committing this report and
  the changes; a clean worktree is required for completion.

| Package | Passing test files | Passing tests |
|---|---:|---:|
| kit | 8 | 61 |
| http-kit | 20 | 187 |
| vue | 27 | 443 |
| mtb | 12 | 122 |
| rd | 15 | 148 |
| admin | 4 | 15 |
| portal | 2 | 6 |
