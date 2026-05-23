# KOBEN + Claude Code

[Claude Code](https://claude.com/claude-code) runs an agentic loop: think → call
tools → think again. On an ambiguous task that loop can fall into a **cycle** —
search a file, read it, decide to search again, forever.

KOBEN catches it.

```bash
npm install
npm run start -w @koben-examples/claude-code
```

## What you'll see

```
🛡️  [koben] execution halted — cyclic pattern [llm:think → tool:search → tool:read] repeated 3×

execution trace
session
  · task:fix-bug
    ✓ llm:think
    ✓ tool:search
    ✓ tool:read
    ✓ llm:think
    ✓ tool:search
    ✓ tool:read
    ✓ llm:think
    ✓ tool:search

steps 9 · cost 12400 · status stopped
```

The `·` next to `task:fix-bug` means it was still running when KOBEN halted it.
The trace tree is what `koben.trace()` returns — your post-mortem view.

## How to use it in your own project

When you build a sub-agent or a tool-running loop in code (the kind Claude Code
writes for you), wrap the steps:

```ts
import { koben } from '@koben/core'

koben.enable({ maxCost: 200_000 })

await koben.guard('task:fix-bug', async () => {
  for (let turn = 0; turn < maxTurns; turn++) {
    await koben.guard('llm:think', () => model.complete(prompt))
    await koben.guard('tool:search', () => search(query))
    await koben.guard('tool:read', () => read(path))
  }
})
```

KOBEN's **cycle detector** trips on the repeating `think → search → read`
pattern and throws a `KobenStopError` — before it burns your token budget.

`koben.trace()` then shows the full nested execution so you can see *exactly*
where the agent got stuck.
