# STATUS-NOTES

Contract gaps and workarounds encountered during WP2.

## `IQueryRecord` has no `statement` field

The WP2 brief asks the system prompt to list known queries "one line each: handle,
statement and count". The contract `IQueryRecord` in
`packages/assistant/src/runtime/server/types.ts` has no `statement` field (only
`handle`, `useCase`, `criteria`, `queryId`, `count`, `total`, `updatedAt`).

**Workaround:** `agent/prompt.ts` reads `criteria.statement` when the tools
(WP1) store a statement string inside the `criteria` object; otherwise it falls
back to a truncated JSON rendering of `criteria`. If WP1 wants a clean
`statement` field on `IQueryRecord`, the contract in `server/types.ts` needs to
be extended.

## `runTurn` receives `dip` in addition to the brief's signature

The brief lists `runTurn({ config, provider, tools, user, useCase, conversation,
message, emit, signal })` but `IToolContext` requires a `dip: IDipClient` and the
loop must not see the user's token. The route therefore builds the DIP client
(step 9 of the brief) and passes it as an additional `dip` option to `runTurn`.
