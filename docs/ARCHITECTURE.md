# KOBEN — Architecture (Phase 1)

KOBEN is a lightweight AI execution protection layer. This document describes
the Phase 1 design: the monorepo, the event model, the guards, replay and the
MCP plan. The guiding constraint is **stay small** — KOBEN is invisible
infrastructure, not a platform.

## 1. Monorepo

```
koben/
├── package.json            npm workspaces, build/test/typecheck scripts
├── tsconfig.base.json      shared compiler options
├── tsconfig.json           root typecheck project
├── packages/
│   ├── core/               @koben/core   — the SDK
│   ├── replay/             @koben/replay — record + replay
│   └── mcp/                @koben/mcp    — MCP tool protection
├── examples/               runnable, copy-pasteable integrations
└── docs/                   architecture + strategy
```

- **npm workspaces** — no extra package-manager dependency.
- **TypeScript + Node.js**, ESM (`NodeNext`), `strict`.
- **Zero runtime dependencies** in every published package.
- **Tests** use the built-in `node:test` runner — no framework.
- Each package builds with `tsc` to `dist/` and ships `dist/` only.

## 2. The event model

Everything KOBEN observes is one immutable `KobenEvent` on a single, ordered,
per-session timeline. Guards, tracing, replay and audit are all just readers of
that timeline — this is what keeps KOBEN composable and small.

```ts
interface KobenEvent {
  id: string            // unique event id
  seq: number           // monotonic sequence within the session
  ts: number            // epoch ms
  sessionId: string
  type: 'session.start' | 'session.end'
      | 'step.start' | 'step.end' | 'step.error'
      | 'cost' | 'guard.trip' | 'stop' | 'resume'
  name?: string         // step / action name
  stepId?: string       // pairs start/end/error/cost for one step
  parentId?: string     // enclosing step — gives the trace its tree shape
  durationMs?: number
  cost?: number
  kind?: GuardKind       // for guard.trip
  reason?: string
  error?: string
  meta?: Record<string, unknown>
}
```

The **event bus** (`EventBus`) is a tiny synchronous typed emitter. The runtime
emits; listeners (`koben.on()`) and the optional `sink` (replay recorder)
consume. A throwing listener can never break the protected execution.

## 3. The guard pipeline

`koben.guard(name, fn, opts)` is the core primitive. Around the user's `fn`:

```
guard(name, fn)
  │
  ├─ assert not stopped ───────────────► throw KobenStopError
  ├─ budget guard   (stepCount > maxSteps?)
  ├─ loop guard     (LoopDetector.push)
  │      ├─ repetition  — one name N× in the window
  │      └─ cycle       — period-2..6 pattern repeated 3×
  ├─ emit step.start  { stepId, parentId }
  ├─ run fn inside an AsyncLocalStorage step context
  ├─ emit step.end / step.error  { durationMs }
  ├─ cost guard      (CostGuard.add → total vs maxCost)
  └─ on any trip → guard.trip event → policy
                     ├─ onTrip:'stop' → stop + throw KobenStopError
                     └─ onTrip:'warn' → console.warn, continue
```

- **Loop detection** keeps a sliding window of recent step names. Repetition is
  a per-name count; cycles are detected by comparing the last three blocks of
  a candidate period. O(window) per step.
- **Cost guard** accumulates caller-reported cost. The unit is the caller's —
  tokens, USD cents, requests. A per-step ceiling catches single huge calls.
- **Budget guard** is a hard ceiling on total steps — the last line of defense
  against an unbounded loop the heuristics somehow miss.
- **Emergency stop** is runtime state. Once stopped, every `guard()`/`step()`
  throws `KobenStopError` immediately. `koben.resume()` lifts it.

**Parent tracking** uses `node:async_hooks` `AsyncLocalStorage`: a guarded step
runs its `fn` inside a context carrying its `stepId`, so any nested
`koben.guard()` records the right `parentId` — even across `await`. This is how
tracing gets a correct tree for free, with no manual span plumbing.

## 4. Tracing

`buildTrace(events)` folds the flat event log into a `TraceNode` tree using
`stepId`/`parentId`. Cost rolls up from children. It is pure — the same
function runs live (`koben.trace()`) or over a replayed file. Tracing is not a
separate system; it is a projection of the event log.

## 5. Replay (`@koben/replay`)

Replay is, again, just the event log — persisted.

- **`Recorder`** is a `sink`: wire `koben.enable({ sink: recorder.sink })` and
  every event is captured. `save()` writes **JSONL** (one event per line —
  append-only, `grep`-able, `diff`-able, streamable).
- **`Player`** loads a JSONL trace and exposes `replay()` (re-emit the
  timeline, optionally at real speed), `summary()`, `trace()` and `trips()` —
  the post-mortem view of what went wrong.

A run is shared by sharing a file. No service, no storage backend.

## 6. MCP compatibility (`@koben/mcp`)

`@koben/mcp` mirrors the MCP `Tool` shape (`name`, `description`,
`inputSchema`, `handler`) **without importing the MCP SDK** — staying
dependency-free and version-agnostic.

- `guardTool` / `guardTools` — wrap MCP tool handlers so every call is a
  guarded, traced KOBEN step with optional per-call cost.
- `kobenControlTools()` — exposes KOBEN itself as MCP tools (`koben_report`,
  `koben_trace`, `koben_emergency_stop`, `koben_resume`) so an MCP host or the
  agent can introspect and halt a run.

**Future MCP work (Phase 2):** a drop-in `@koben/mcp/server` that wraps a real
`@modelcontextprotocol/sdk` server and auto-guards every registered tool, plus
a transport-level interceptor.

## 7. Design rules

1. **Small over complete.** Every package has zero runtime dependencies.
2. **One timeline.** Guards, tracing, replay, audit are all readers of events.
3. **Work immediately.** `koben.guard()` auto-enables with safe defaults.
4. **Fail loud, fail fast.** A tripped guard throws; it never silently mutates.
5. **Never break the host.** Listeners and sinks are sandboxed; KOBEN overhead
   is O(window) per step and synchronous.

## 8. Out of scope (deliberately)

Enterprise governance, dashboards, observability suites, workflow builders, AI
copilots. KOBEN is a protection layer — it ends where those begin.
