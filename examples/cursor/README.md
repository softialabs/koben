# KOBEN + Cursor

[Cursor](https://cursor.com)'s agent writes and runs iterative loops for you.
KOBEN can run in **warn mode** — it observes and reports, without throwing — so
you keep full control and wire your own kill-switch policy.

```bash
npm install
npm run start -w @koben-examples/cursor
```

## What you'll see

```
⚠️  guard warning #1 — step "agent:iterate" repeated 6× within the last 6 steps
⚠️  guard warning #2 — step "agent:iterate" repeated 7× within the last 7 steps
⚠️  guard warning #3 — step "agent:iterate" repeated 8× within the last 8 steps
🛑 execution halted by the KOBEN kill switch

steps 8 · cost 4900 · status stopped
warnings observed: 3
```

KOBEN never threw — *you* did, on the third warning. That is the point of
warn mode: full visibility, your policy.

## The pattern

```ts
import { koben } from '@koben/core'

koben.enable({ onTrip: 'warn' }) // observe, don't throw

let warnings = 0
koben.on('guard.trip', (event) => {
  warnings++
  if (warnings >= 3) koben.stop('auto kill switch')
})

// every iteration the agent writes goes through guard()
await koben.guard('agent:iterate', () => step())
```

- `onTrip: 'warn'` — KOBEN reports loop / cost / budget trips but never throws;
- `koben.on('guard.trip', …)` — you receive every trip and decide;
- `koben.stop()` — your kill switch; the next guarded step fails fast.

This is the "Sentry for AI agents" mode: full visibility, your policy.
