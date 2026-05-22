# KOBEN replay example

A runaway agent is recorded to a JSONL audit log while it runs. Then — as a
separate step, the way a real post-mortem works — the log is reloaded and the
whole run is walked event by event.

```bash
npm install
npm run start -w @koben-examples/replay
```

You will see the run get recorded to a `.koben.jsonl` file, then a full
**replay timeline** rebuilt from that file: every step, every cost, and the
exact guard trip that ended the run — plus a recomputed summary.

## Use it in your own project

```ts
import { koben } from '@koben/core'
import { Recorder, Player } from '@koben/replay'

const recorder = new Recorder()
koben.enable({ sink: recorder.sink })
// …run your agent…
recorder.save('run.koben.jsonl')

// later — investigate what happened
const player = Player.load('run.koben.jsonl')
console.log(player.summary())   // steps, cost, status, trips
console.log(player.trips())     // jump straight to what went wrong
console.log(player.trace())     // the nested execution tree
```

Every guarded run is auditable after the fact. No agent should be a black box.
