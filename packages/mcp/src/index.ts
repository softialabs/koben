// @koben/mcp — MCP-compatible execution protection.
//
//   import { guardTools, kobenControlTools } from '@koben/mcp'
//
//   // wrap your MCP tools so every call is guarded + traced
//   const safeTools = guardTools(myTools, { cost: 1000 })
//
//   // expose KOBEN's own controls as MCP tools
//   const controls = kobenControlTools()
//
export { guardTool, guardTools, guardHandler } from './wrap.js'
export type { GuardToolOptions } from './wrap.js'
export { kobenControlTools } from './tools.js'
export type { McpTool, McpToolHandler, McpToolResult, McpContent, McpInputSchema } from './types.js'
