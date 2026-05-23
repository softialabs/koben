# KOBEN + OpenAI Agents

The [OpenAI Agents SDK](https://github.com/openai/openai-agents-js) gives tools
a shape — `name`, `description`, parameter schema, handler — that matches MCP.
So `@koben/mcp`'s `guardTools()` wraps an entire toolset in one call.

```bash
npm install
npm run start -w @koben-examples/openai-agents
```

## What you'll see

```
  web_search → results for "koben"
  run_code → code executed
  web_search → results for "koben"
[koben] execution stopped — accumulated cost 10500 exceeds budget 10000

🛡️  KOBEN stopped the run — accumulated cost 10500 exceeds budget 10000

steps 3 · cost 10500/10000 · status stopped
```

Three calls × 3 500 cost units = 10 500 — one tick past the budget. KOBEN
stops the run before the fourth call, instead of letting it quietly burn
money.

## The pattern

```ts
import { koben } from '@koben/core'
import { guardTools } from '@koben/mcp'

koben.enable({ maxCost: 10_000 }) // token budget for the run

const safeTools = guardTools(tools, {
  cost: (args) => estimateTokens(args), // attribute cost per call
})
// hand `safeTools` to your Agent exactly as before
```

Every tool call now flows through KOBEN's loop, budget and cost guards. When
the run crosses its token budget, KOBEN throws a `KobenStopError` instead of
letting the agent quietly burn money.

This is the "Stripe for AI execution protection" idea: a thin layer the agent
never notices — until it needs to.
