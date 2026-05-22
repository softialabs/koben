// KOBEN — Cursor integration example.
// Cursor's agent writes and runs iterative loops. Here KOBEN runs in *warn
// mode*: it observes and reports guard trips without throwing, and you wire
// your own kill-switch policy on top of the event stream.
//
//   npm run start -w @koben-examples/cursor
import { koben } from '@koben/core'

// warn mode — KOBEN reports, it does not throw. You stay in control.
koben.enable({ onTrip: 'warn', quiet: true, maxRepeats: 6 })

// Custom kill switch: after 3 guard warnings, pull the cord ourselves.
let warnings = 0
koben.on('guard.trip', (event) => {
  warnings++
  console.log(`⚠️  guard warning #${warnings} — ${event.reason}`)
  if (warnings >= 3) {
    koben.stop('auto kill switch — too many guard warnings')
  }
})

async function agentLoop(): Promise<void> {
  for (let i = 0; i < 200; i++) {
    try {
      await koben.guard('agent:iterate', async () => {
        await sleep(4)
        koben.cost(700)
      })
    } catch {
      console.log('🛑 execution halted by the KOBEN kill switch')
      return
    }
  }
}

await agentLoop()

const report = koben.report()
console.log(`\nsteps ${report.steps} · cost ${report.totalCost} · status ${report.status}`)
console.log(`warnings observed: ${warnings}`)

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
