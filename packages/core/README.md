# @koben/core

The lightweight AI execution protection layer.

```bash
npm install @koben/core
```

```ts
import { koben } from '@koben/core'

koben.enable()

// wrap any agent action — tool calls, LLM calls, workflow steps
const result = await koben.guard('tool:search', () => search(query), { cost: 1200 })
```

You now have, with zero extra setup:

- **loop detection** — runaway repetition and `A → B → A → B` cycles;
- **step budget** — a hard ceiling on how many steps a session may run;
- **cost guard** — stop before the token / dollar budget is burned;
- **emergency stop** — `koben.stop()`, and every later step throws;
- **execution tracing** — `koben.trace()` returns a nested span tree;
- **audit trail** — `koben.events()` is a replayable event log.

## API

| Call | What it does |
|------|--------------|
| `koben.enable(config?)` | Start a session. Optional — the first call auto-enables. |
| `koben.guard(name, fn, opts?)` | Run `fn` as a protected, traced step. |
| `koben.step(name, opts?)` | Mark a step you cannot wrap (tight loops). |
| `koben.cost(units, meta?)` | Report cost — tokens, USD cents, requests. |
| `koben.stop(reason?)` / `koben.resume()` | Emergency stop / lift it. |
| `koben.on(topic, handler)` | Subscribe to events (`'*'` for all). |
| `koben.report()` | Compact session snapshot. |
| `koben.trace()` | Execution span tree. |
| `koben.events()` | Full event log — feed to `@koben/replay`. |

## Config

```ts
koben.enable({
  maxSteps: 500,       // hard step ceiling
  maxRepeats: 12,      // trip on this many repeats of one step
  loopWindow: 40,      // sliding window for loop detection
  maxCost: 1_000_000,  // accumulated cost budget (your unit)
  maxStepCost: 50_000, // reject any single oversized step
  onTrip: 'stop',      // 'stop' (throw) | 'warn' (log + continue)
  sink: recorder.sink, // stream events to @koben/replay
  quiet: false,
})
```

When a guard trips and `onTrip` is `'stop'`, KOBEN throws a `KobenStopError`.
Catch it with `isKobenStop(err)` to fail gracefully.

MIT licensed. Part of the [KOBEN](https://github.com/softialabs/koben) monorepo.
