// KOBEN — Claude Code integration example.
// Claude Code drives an agentic loop: think → call tools → think again. When a
// task is ambiguous the loop can fall into a cycle (search → read → search …).
// Wrap the loop's steps in `koben.guard()` and KOBEN catches the cycle.
//
//   npm run start -w @koben-examples/claude-code
import { koben, isKobenStop } from '@koben/core'
import type { TraceNode } from '@koben/core'

koben.enable({ maxCost: 200_000 })

const tools = {
  async search(): Promise<string[]> {
    koben.cost(1200)
    await sleep(8)
    return ['fileA.ts', 'fileB.ts']
  },
  async read(): Promise<string> {
    koben.cost(800)
    await sleep(8)
    return 'file contents…'
  },
}

/** A task loop of the kind Claude Code runs — here it is stuck in a cycle. */
async function runTask(): Promise<void> {
  await koben.guard('task:fix-bug', async () => {
    for (let turn = 0; turn < 100; turn++) {
      await koben.guard('llm:think', async () => {
        koben.cost(2400)
        await sleep(5)
      })
      await koben.guard('tool:search', () => tools.search())
      await koben.guard('tool:read', () => tools.read())
    }
  })
}

try {
  await runTask()
} catch (err) {
  if (!isKobenStop(err)) throw err
  console.log(`\n🛡️  ${err.message}\n`)
}

console.log('execution trace')
console.log(renderTrace(koben.trace()))

const report = koben.report()
console.log(`\nsteps ${report.steps} · cost ${report.totalCost} · status ${report.status}`)

function renderTrace(node: TraceNode, depth = 0): string {
  const pad = '  '.repeat(depth)
  const mark = node.status === 'error' ? '✕' : node.status === 'ok' ? '✓' : '·'
  const head = depth === 0
    ? 'session'
    : `${mark} ${node.name} (${node.durationMs ?? 0}ms, cost ${node.cost})`
  const lines = [pad + head]
  for (const child of node.children) lines.push(renderTrace(child, depth + 1))
  return lines.join('\n')
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
