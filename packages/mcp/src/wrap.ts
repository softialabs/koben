// KOBEN mcp — wrap MCP tools in KOBEN protection. Every guarded tool call
// flows through the loop / budget / cost guards and lands in the trace, so an
// agent calling tools through MCP cannot run away.
import { koben, type Koben } from '@koben/core'
import type { McpTool, McpToolHandler } from './types.js'

/** Options for guarding an MCP tool. */
export interface GuardToolOptions {
  /** KOBEN runtime to use. Default: the shared `koben` singleton. */
  runtime?: Koben
  /** Cost per call — a fixed number, or computed from the call arguments. */
  cost?: number | ((args: Record<string, unknown>) => number)
  /** Step-name prefix. Default `'mcp:'`. */
  prefix?: string
}

/** Wrap a bare MCP tool handler so each call is a guarded KOBEN step. */
export function guardHandler(
  name: string,
  handler: McpToolHandler,
  opts: GuardToolOptions = {},
): McpToolHandler {
  const runtime = opts.runtime ?? koben
  const prefix = opts.prefix ?? 'mcp:'
  return (args) => {
    const cost = typeof opts.cost === 'function' ? opts.cost(args) : opts.cost
    return runtime.guard(
      `${prefix}${name}`,
      () => handler(args),
      cost !== undefined ? { cost } : {},
    )
  }
}

/** Wrap a full MCP tool definition — its handler becomes a guarded step. */
export function guardTool(tool: McpTool, opts: GuardToolOptions = {}): McpTool {
  return { ...tool, handler: guardHandler(tool.name, tool.handler, opts) }
}

/** Guard a whole toolset in one call. */
export function guardTools(tools: McpTool[], opts: GuardToolOptions = {}): McpTool[] {
  return tools.map((tool) => guardTool(tool, opts))
}
