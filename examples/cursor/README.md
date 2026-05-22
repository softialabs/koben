# KOBEN + Cursor

[Cursor](https://cursor.com)'s agent writes and runs iterative loops for you.
KOBEN can run in **warn mode** — it observes and reports, without throwing — so
you keep full control and wire your own kill-switch policy.

```bash
npm install
npm run start -w @koben-examples/cursor
```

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
