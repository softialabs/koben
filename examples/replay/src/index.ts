// KOBEN — replay timeline example.
// The agent run is over. It went wrong. What did it actually *do*?
// KOBEN streamed every event to a JSONL audit log while it ran. Reload that
// log later — anywhere, no access to the original process — and walk the
// timeline. This is the post-mortem tool for AI agents.
//
//   npm run start -w @koben-examples/replay
import { koben, isKobenStop } from '@koben/core'
import type { KobenEvent } from '@koben/core'
import { Recorder, Player } from '@koben/replay'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const LOG = join(tmpdir(), 'agent-run.koben.jsonl')

// ── 1. run a doomed agent, recording every event to disk ──
const recorder = new Recorder()
koben.enable({ sink: recorder.sink, maxRepeats: 6, quiet: true })

try {
  while (true) {
    await koben.guard('tool:db-query', async () => {
      await sleep(8)
      koben.cost(1500)
    })
  }
} catch (err) {
  if (!isKobenStop(err)) throw err
}

recorder.save(LOG)
console.log(`recorded → ${LOG}\n`)

// ── 2. later, somewhere else: reload the run and investigate ──
const player = Player.load(LOG)
const t0 = player.events[0]?.ts ?? 0

console.log(`replay timeline — ${player.length} events`)
for (const event of player.events) {
  console.log(`  +${String(event.ts - t0).padStart(4)}ms  ${label(event)}`)
}

const trip = player.trips()[0]
console.log(`\n🛡️  the run was halted — ${trip?.reason ?? 'n/a'}`)

const summary = player.summary()
console.log(`summary · steps ${summary.steps} · cost ${summary.totalCost} · status ${summary.status}`)

/** A one-line, human label for a recorded event. */
function label(event: KobenEvent): string {
  if (event.type === 'cost') return `cost +${event.cost}`
  if (event.type === 'guard.trip') return `⚠ guard.trip — ${event.reason ?? ''}`
  return event.name ? `${event.type} ${event.name}` : event.type
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
