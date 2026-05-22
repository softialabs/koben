// KOBEN — OpenAI Agents integration example.
// OpenAI Agents SDK tools share MCP's shape (name, description, schema,
// handler), so `@koben/mcp`'s `guardTools()` wraps a whole toolset in one
// call. Here the agent's run burns past its token budget — KOBEN stops it.
//
//   npm run start -w @koben-examples/openai-agents
import { koben, isKobenStop } from '@koben/core'
import { guardTools } from '@koben/mcp'
import type { McpTool } from '@koben/mcp'

koben.enable({ maxCost: 10_000 }) // a 10k-token budget for the whole run

const tools: McpTool[] = [
  {
    name: 'web_search',
    description: 'Search the web.',
    inputSchema: { type: 'object', properties: { q: { type: 'string' } } },
    handler: async (args) => {
      await sleep(6)
      return { content: [{ type: 'text', text: `results for "${String(args.q)}"` }] }
    },
  },
  {
    name: 'run_code',
    description: 'Execute a snippet of code.',
    inputSchema: { type: 'object', properties: { src: { type: 'string' } } },
    handler: async () => {
      await sleep(6)
      return { content: [{ type: 'text', text: 'code executed' }] }
    },
  },
]

// guard the whole toolset — each call is attributed ~3500 tokens of cost
const safeTools = guardTools(tools, { cost: 3500 })
const byName = new Map(safeTools.map((tool) => [tool.name, tool]))

async function agentRun(): Promise<void> {
  const plan = ['web_search', 'run_code', 'web_search', 'run_code', 'web_search',
    'run_code', 'web_search', 'run_code', 'web_search', 'run_code']
  for (const toolName of plan) {
    const tool = byName.get(toolName)!
    const result = await tool.handler({ q: 'koben', src: 'print(1)' })
    console.log(`  ${toolName} → ${result.content[0]?.text}`)
  }
}

try {
  await agentRun()
} catch (err) {
  if (!isKobenStop(err)) throw err
  console.log(`\n🛡️  KOBEN stopped the run — ${err.reason}`)
}

const report = koben.report()
console.log(`\nsteps ${report.steps} · cost ${report.totalCost}/10000 · status ${report.status}`)

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
