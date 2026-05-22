# KOBEN starter example

The smallest possible KOBEN demo: a buggy agent retries a failing tool forever,
and KOBEN stops it.

```bash
npm install
npm run start -w @koben-examples/starter
```

Expected output:

```
🛡️  KOBEN halted the agent — step "tool:fetch-weather" repeated 8× within the last 8 steps

session report
  steps       : 7
  cost        : 6300
  status      : stopped
  guard trips : loop.repeat

replay — 24 events recorded
  first trip: step "tool:fetch-weather" repeated 8× within the last 8 steps
```

What you just saw:

- `koben.enable()` turned on protection with two limits;
- `koben.guard()` wrapped each tool call;
- the **loop guard** tripped on the 8th identical call and threw a `KobenStopError`;
- the **recorder** captured the whole run — replayable, auditable.
