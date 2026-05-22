// KOBEN — MCP guard example.
// A Model Context Protocol tool is just { name, description, schema, handler }.
// `guardTools()` wraps a whole toolset in one call, so every tool invocation is
// loop-checked, cost-counted and traced. And `kobenControlTools()` gives the
// agent host KOBEN's own off switch — as MCP tools it can call.
//
//   npm run start -w @koben-examples/mcp
import { koben, isKobenStop } from '@koben/core'
import { guardTools, kobenControlTools } from '@koben/mcp'
import type { McpTool } from '@koben/mcp'

koben.enable({ maxRepeats: 5, quiet: true })

// a tiny MCP toolset — the kind an agent host exposes to a model
const tools: McpTool[] = [
  {
    name: 'search_docs',
    description: 'Search the documentation.',
    inputSchema: { type: 'object', properties: { q: { type: 'string' } } },
    handler: async (args) => {
      await sleep(6)
      return { content: [{ type: 'text', text: `docs for "${String(args.q)}"` }] }
    },
  },
]

// one wrapper guards the whole toolset — ~1100 tokens attributed per call
const [searchDocs] = guardTools(tools, { cost: 1100 })

// a buggy agent calls the same tool over and over
async function agentHost(): Promise<void> {
  for (let i = 0; i < 50; i++) {
    const out = await searchDocs!.handler({ q: 'koben' })
    console.log(`  call ${i + 1} → ${out.content[0]?.text}`)
  }
}

try {
  await agentHost()
} catch (err) {
  if (!isKobenStop(err)) throw err
  console.log(`\n🛡️  KOBEN stopped the MCP toolset — ${err.reason}`)
}

// the agent host can inspect the run through KOBEN's own MCP control tools
const report = kobenControlTools().find((tool) => tool.name === 'koben_report')!
const snapshot = await report.handler({})
console.log('\nkoben_report — an MCP tool the host can call to see the truth:')
console.log(snapshot.content[0]?.text)

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
