// KOBEN mcp — control tools. Exposes KOBEN itself as MCP tools, so an MCP
// client (or the agent's host) can inspect a run and pull the cord. Register
// these alongside your own tools on any MCP server.
import { koben, type Koben } from '@koben/core'
import type { McpTool, McpToolResult } from './types.js'

function text(value: unknown): McpToolResult {
  const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  return { content: [{ type: 'text', text: body }] }
}

/**
 * MCP tools that expose KOBEN's protection controls:
 *  - `koben_report`         — a snapshot of the protected session
 *  - `koben_trace`          — the execution trace tree
 *  - `koben_emergency_stop` — halt execution now
 *  - `koben_resume`         — lift an emergency stop
 */
export function kobenControlTools(runtime: Koben = koben): McpTool[] {
  return [
    {
      name: 'koben_report',
      description: 'Snapshot of the KOBEN-protected session: steps, errors, cost, guard trips.',
      inputSchema: { type: 'object', properties: {} },
      handler: () => text(runtime.report()),
    },
    {
      name: 'koben_trace',
      description: 'The execution trace of the current session as a nested span tree.',
      inputSchema: { type: 'object', properties: {} },
      handler: () => text(runtime.trace()),
    },
    {
      name: 'koben_emergency_stop',
      description: 'Immediately halt the protected execution. Every later guarded step fails fast.',
      inputSchema: {
        type: 'object',
        properties: { reason: { type: 'string', description: 'Why execution is being stopped.' } },
      },
      handler: (args) => {
        const reason = typeof args.reason === 'string' ? args.reason : undefined
        runtime.stop(reason)
        return text(`Execution stopped${reason ? ` — ${reason}` : ''}.`)
      },
    },
    {
      name: 'koben_resume',
      description: 'Lift an emergency stop and allow execution to continue.',
      inputSchema: { type: 'object', properties: {} },
      handler: () => {
        runtime.resume()
        return text('Execution resumed.')
      },
    },
  ]
}
