# D5: portal data layer for contract v0.3

Base: `1d97c44a` (`fix(vue): polish similarity workspace alignment and comparisons`),
branch `similarity`. The starting worktree was clean. The prior root report was
moved byte for byte to `reports/W15-fix.md`.

## Changes

- kit exports `similarityContract`, `KitExplanationRequest` and
  `buildExplanationRequest`. Search defaults to v0.3; explanation bodies retain
  the applied search profile and append differing WEIGHT_STEP values in descriptor
  order, compared by JSON equality. The four ranking/profile implementation files
  named in the brief remain unchanged.
- http-kit adds compact row/item and explanation schemas, strict factory variants,
  inferred types, parsers, exports, `SimilarityAPI.explain` and `toCompactRow`.
  Search results and pools now contain compact rows; explanation results retain
  full rows. Both packages remain framework-free and generic by descriptor.
- Copied all thirteen v0.3 examples byte for byte. Converted the two unseen bundles
  and added their first-row explanation results, for seventeen local JSON fixtures.
- Tests assert the filename-to-schema dispatch table, strict lossless round trips
  including member order, exact explanation request bodies, empty and ordered
  rerank maps, JSON equality, full-row rejection in search results, projection
  equality against visible rows (including exact kit WEIGHTED_SUM reranking for
  example 5.11), and explanation API paths, bodies and HTTP errors.

## Verification

Environment sourced from the harness before initial inspection and verification.

| Check | Before | After |
|---|---:|---:|
| kit test files / tests passing | 6 / 51 | 7 / 53 |
| http-kit test files / tests passing | 20 / 172 | 20 / 187 |
| http-kit type errors | 0 | 0 |

- `npx nx run-many -t build --projects=@dnpm-dip/kit,@dnpm-dip/http-kit`:
  both targets succeeded.
- `npm run test --workspace=packages/kit` and
  `npm run test --workspace=packages/http-kit`: counts above.
- ESLint checked every changed file; TypeScript files pass, JSON and Markdown
  are outside this repository's configured lint file types.
- All thirteen copied examples equal the binding resource files byte for byte;
  the archived report equals the base report byte for byte.
- The prescribed framework-import grep prints nothing.
- Final committed worktree checked with `git status --short`: empty.

## Decisions, deviations and open points

The fixture conversion was performed once with Python, following contract 3.7:
filter each explanation array by `inRow`, project only the documented display
members, replace candidate explanation with nullable `rowItems`, drop modality
`order` and replace its explanation with `rowItems`, retaining every numeric value
and summary. Full first rows were saved before projection; explanation requests
use the search result's effective `request`. All bundle contract strings became
v0.3. No conversion script is committed.

The original unseen-empty first row contained no fact, so setting an existing
fact's `inRow` flag was impossible. Added one generic candidate-level fact with a
null query and a coded candidate, marked it and the existing note `inRow: true`,
then projected the row. This supplies both required chip types without naming ids
in source code.

The D2 directory `/ceph/ibmi/abi/oliver/AI/DIP/dip-sim/impl/rows-modules/fixtures`
does not exist at verification time. The requested SIMILARITY_FIXTURES_EXTRA run
is therefore pending D2's committed fixtures; its mechanism is unchanged.
D6 must migrate the Vue/MTB/RD consumers to the new transport types. Those packages
were not edited or included in the targeted build.
