# @koben/replay

Record and replay [KOBEN](https://github.com/softialabs/koben) execution traces.

```bash
npm install @koben/replay
```

## Record

```ts
import { koben } from '@koben/core'
import { Recorder } from '@koben/replay'

const recorder = new Recorder()
koben.enable({ sink: recorder.sink })

// …run your agent…

recorder.save('run.koben.jsonl')   // append-friendly JSONL audit log
```

## Replay

```ts
import { Player } from '@koben/replay'

const player = Player.load('run.koben.jsonl')

player.summary()   // { status, steps, errors, totalCost, trips, … }
player.trace()     // nested span tree
player.trips()     // exactly what tripped a guard — the post-mortem
await player.replay((event) => console.log(event.type, event.name))
```

## Why JSONL

One JSON event per line: append-only, `grep`-able, `diff`-able, streamable.
The natural shape for an AI agent audit trail — share a run by sharing a file.

MIT licensed. Part of the [KOBEN](https://github.com/softialabs/koben) monorepo.
