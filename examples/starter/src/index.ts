// KOBEN — starter example.
// A toy "AI agent" gets stuck retrying the same tool forever. Without KOBEN it
// runs until the process (or your token budget) dies. With KOBEN: stopped.
//
//   npm run start -w @koben-examples/starter
import { koben, isKobenStop } from '@koben/core'
import { Recorder, Player } from '@koben/replay'

const recorder = new Recorder()

koben.enable({
  sink: recorder.sink, // stream every event to the replay recorder
  maxRepeats: 8,        // trip after the same step repeats 8×
  maxCost: 50_000,      // ...or after 50k cost units, whichever comes first
})

/** A buggy agent: the tool keeps "failing", so it retries — forever. */
async function buggyAgent(): Promise<void> {
  while (true) {
    await koben.guard('tool:fetch-weather', async () => {
      await sleep(10)
      koben.cost(900) // ~900 tokens spent on each call
      return { ok: false }
    })
  }
}

try {
  await buggyAgent()
} catch (err) {
  if (!isKobenStop(err)) throw err
  console.log(`\n🛡️  KOBEN halted the agent — ${err.reason}\n`)
}

const report = koben.report()
console.log('session report')
console.log(`  steps       : ${report.steps}`)
console.log(`  cost        : ${report.totalCost}`)
console.log(`  status      : ${report.status}`)
console.log(`  guard trips : ${report.trips.map((t) => t.kind).join(', ') || 'none'}`)

const player = Player.fromEvents(recorder.events)
console.log(`\nreplay — ${player.length} events recorded`)
console.log(`  first trip: ${player.trips()[0]?.reason ?? 'none'}`)

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
