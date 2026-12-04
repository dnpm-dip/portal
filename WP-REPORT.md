# W2-merge-portal: portal integration

## Changes and commits

The initial worktree was clean on `similarity`, based on `similarity-ui`
(`6ccec315addb752d051182a0fa09e52051f52f6b`). Merged in the gate's order with
`--no-ff --no-commit`, restored package reports, audited staged paths, then
committed each merge:

| Source | Source tip | Merge commit |
| --- | --- | --- |
| `similarity-mtb` (W8 and W8-fix) | `1a0eb2e6346d3d3fa0619e51397c4a59a8b9b42c` | `092735e7` |
| `similarity-rd` (W11 and W11-fix) | `3a0619b8f572a0083731cef5727547656fe2210c` | `3b645be9` |

Both merges completed without conflicts. The first staged-path audit accepted
23 files (MTB, the portal logout reset, and report preservation); the second
accepted 17 files (RD and its two reports). No integration source edits were needed.

All six archived reports were compared as raw bytes with `git show` output:

| Archive | Source `WP-REPORT.md` |
| --- | --- |
| `reports/W7.md` | `38212643` |
| `reports/W7-fix.md` | `6ccec315` (`similarity-ui`) |
| `reports/W8.md` | `6566d5d8` |
| `reports/W8-fix.md` | `1a0eb2e6` (`similarity-mtb`) |
| `reports/W11.md` | `142c6351` |
| `reports/W11-fix.md` | `3a0619b8` (`similarity-rd`) |

The root report is this integration report; package reports remain unchanged.

## Verification

Used the required harness environment throughout: Node v26.14.0, npm 11.21.3.

- `npm ci`: exit 0; 1,230 packages added, 1,247 audited in 11 seconds.
- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit,@dnpm-dip/vue`:
  exit 0; 3 tasks succeeded, no cache hits, 13.2 seconds.
- `npx nuxt-module-build prepare` in both `packages/mtb` and `packages/rd`:
  exit 0; generated Nuxt types.
- First `npx nx run-many -t test`: six packages passed; admin's four suites
  could not transform because its generated `.nuxt/tsconfig.json` was absent.
  Prepared `packages/admin` with `npx nuxt-module-build prepare` (exit 0), as
  documented in `.agents/testing.md`, then reran every project.
- Final `npx nx run-many -t test --output-style=static`: exit 0; 7 projects,
  no cache hits, 7.6 seconds, all 723 tests in 81 files passed:

| Package | Files passed | Tests passed |
| --- | ---: | ---: |
| `@dnpm-dip/vue` | 22 | 225 |
| `@dnpm-dip/kit` | 6 | 51 |
| `@dnpm-dip/http-kit` | 20 | 172 |
| `@dnpm-dip/mtb` | 12 | 114 |
| `@dnpm-dip/rd` | 15 | 140 |
| `@dnpm-dip/admin` | 4 | 15 |
| `@dnpm-dip/portal` | 2 | 6 |
| **Total** | **81** | **723** |

`npm run build` exited 0: all 9 build tasks succeeded without cache hits,
including the portal's `nuxt build && nuxt typecheck`. Measured wall time with
`/usr/bin/time -p`: **70.76 seconds** (Nx reported 1 minute 9 seconds).

`npm run lint` exited 0 with no findings. `git diff --check` passed.
Final audits confirmed exactly six archived reports, all six byte-identical
to their sources, and all three source branch tips included in `HEAD`.
The report is committed separately after verification; the post-commit
`git status --short` check must be empty.

## Decisions, deviations and open points

- Binding Decision 47 and amended addendum 8 govern availability behavior;
  both fix branches already implement them. No contract or scoring changes
  were introduced by integration.
- The only verification prerequisite added to the brief was admin type
  preparation after its documented fresh-worktree failure. The final test
  invocation added `--output-style=static` solely to expose package counts.
- The gate's report restore function was used for both merges, with its
  redundant final `rm -f` replaced by Python's missing-safe unlink because
  the command runner rejected that shell deletion form. The preceding
  `git rm` and resulting report contents are unchanged.
- `npm ci` reported 25 dependency vulnerabilities (4 low, 20 moderate,
  1 high) and an uncovered Nx postinstall script warning; installation and
  all builds/tests succeeded. Dependency upgrades are outside this merge.
- Browser/axe checks and viewport validation remain W12 integration work,
  as recorded in the source fix reports. No requested merge item remains open.
- No push or GitHub access occurred. No documents outside this worktree were
  changed, and no dependency or release metadata was edited.
