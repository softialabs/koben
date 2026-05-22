<div align="center">

# KOBEN

**A lightweight AI execution protection layer.**

Loop detection · cost guard · emergency stop · execution tracing · replay.
One line to enable. Zero runtime dependencies.

[![CI](https://github.com/koben-dev/koben/actions/workflows/ci.yml/badge.svg)](https://github.com/koben-dev/koben/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@koben/core?color=46e6a0&label=%40koben%2Fcore)](https://www.npmjs.com/package/@koben/core)
[![dependencies](https://img.shields.io/badge/runtime%20deps-0-46e6a0)](packages/core/package.json)
[![types](https://img.shields.io/badge/types-TypeScript-56b6ff)](https://www.typescriptlang.org/)
[![node](https://img.shields.io/badge/node-%E2%89%A520-56b6ff)](package.json)
[![license](https://img.shields.io/badge/license-MIT-8595b4)](LICENSE)

</div>

---

AI agents stopped being text generators. They call APIs, run workflows, spend
tokens and trigger recursive actions. When one goes wrong it does not crash —
it *loops*, quietly, expensively, until something runs out.

**KOBEN is the thin layer that stops that.**

```ts
import { koben } from '@koben/core'

koben.enable()
```

That one line gives you **loop detection**, a **step budget**, a **cost
guard**, an **emergency stop**, **execution tracing** and a **replayable audit
trail**. Wrap your agent's actions and KOBEN does the rest:

```ts
const result = await koben.guard('tool:search', () => search(query), { cost: 1200 })
```

No models. No dashboard. No governance platform. Invisible infrastructure.

## Demo

<!-- Recording recipe + exact commands: assets/README.md -->
![KOBEN stops a runaway agent](assets/demo-starter.gif)

> *Runs in seconds: a buggy agent retries a failing tool forever — KOBEN catches
> the loop on the 8th identical call and halts it.* What that looks like:

```text
🛡️  KOBEN halted the agent — step "tool:fetch-weather" repeated 8× within the last 8 steps

session report
  steps       : 7
  cost        : 6300
  status      : stopped
  guard trips : loop.repeat

replay — 24 events recorded
  first trip: step "tool:fetch-weather" repeated 8× within the last 8 steps
```

## Why KOBEN exists

| The problem | What KOBEN does |
|-------------|-----------------|
| Runaway loops | Detects repetition **and** `A → B → A → B` cycles |
| Infinite execution | Hard step budget per session |
| Token / cost blowups | Cost guard halts before the budget is gone |
| "What did the agent even do?" | Full execution trace + replayable event log |
| No way to pull the cord | `koben.stop()` — every later step fails fast |

KOBEN is to AI execution what Sentry is to errors and Stripe is to payments:
a small, sharp layer you install once and forget — until it saves you.

## Install

```bash
npm install @koben/core
```

`@koben/core` has **zero runtime dependencies** and installs in seconds.

## Quick start

```ts
import { koben, isKobenStop } from '@koben/core'

koben.enable({
  maxRepeats: 10,     // trip after a step repeats 10×
  maxCost: 100_000,   // ...or 100k cost units, whichever first
})

try {
  while (!done) {
    await koben.guard('agent:step', async () => {
      const out = await model.run(prompt)
      koben.cost(out.usage.totalTokens)
      return out
    })
  }
} catch (err) {
  if (isKobenStop(err)) {
    console.warn('KOBEN halted a runaway agent:', err.reason)
  } else {
    throw err
  }
}

console.log(koben.report())   // steps, cost, trips, status
console.log(koben.trace())    // nested execution tree
```

## Packages

| Package | What it is |
|---------|------------|
| [`@koben/core`](packages/core) | The SDK — `koben.enable()`, guards, event bus, tracing |
| [`@koben/replay`](packages/replay) | Record runs to JSONL, replay and post-mortem them |
| [`@koben/mcp`](packages/mcp) | Guard Model Context Protocol tools; expose KOBEN as MCP tools |

## Examples

Each example is a real, runnable workspace — copy-pasteable into your project,
and run in CI so it can never rot.

| Example | Shows |
|---------|-------|
| [`starter`](examples/starter) | **Infinite loop detection** — a runaway agent, stopped |
| [`openai-agents`](examples/openai-agents) | **Runaway cost prevention** — a whole toolset on a token budget |
| [`cursor`](examples/cursor) | **Emergency stop** — warn mode + a custom kill switch |
| [`replay`](examples/replay) | **Replay timeline** — reload a recorded run and post-mortem it |
| [`mcp`](examples/mcp) | **MCP guard** — protect a Model Context Protocol toolset |
| [`claude-code`](examples/claude-code) | Catching a `think → search → read` cycle |

```bash
npm install
npm run example                          # the starter demo
npm run start -w @koben-examples/replay   # any example by name
```

## How it works

KOBEN is **event-driven**. Every guarded step, cost report and guard trip is an
immutable event on a single timeline. Guards read that timeline; tracing and
replay are just two more readers of it.

```text
   koben.guard(...)
         │  emits immutable events
         ▼
 ┌─────────────────────────┐
 │   one session timeline  │   step.start · cost · guard.trip · stop …
 └─────────────────────────┘
       │          │          │
       ▼          ▼          ▼
    guards      trace      replay
 (loop·cost)  (span tree) (JSONL audit)
```

No magic. One event log. Everything else is a reader. Full design in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Develop

```bash
npm install
npm run typecheck
npm test
npm run build
```

Built with TypeScript + Node.js. Tests use the built-in `node:test` runner —
no test framework dependency. See [CONTRIBUTING.md](CONTRIBUTING.md) to add an
example or a guard.

## License

[MIT](LICENSE). KOBEN is a *protection* tool — its supply chain is kept
trustworthy on purpose: zero runtime dependencies, published with npm
provenance. See [SECURITY.md](SECURITY.md).
