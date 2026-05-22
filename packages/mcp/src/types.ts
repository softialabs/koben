// KOBEN mcp — minimal Model Context Protocol shapes. Deliberately dependency
// free: these mirror the MCP `Tool` / tool-result types so KOBEN works with
// any MCP server without pinning a version of the MCP SDK.

/** An MCP text content block. */
export interface McpContent {
  type: 'text'
  text: string
}

/** The result an MCP tool returns. */
export interface McpToolResult {
  content: McpContent[]
  isError?: boolean
}

/** An MCP tool handler — receives call arguments, returns a result. */
export type McpToolHandler = (
  args: Record<string, unknown>,
) => McpToolResult | Promise<McpToolResult>

/** A JSON-schema-shaped input description (MCP `inputSchema`). */
export interface McpInputSchema {
  type: 'object'
  properties?: Record<string, unknown>
  required?: string[]
}

/** An MCP-compatible tool definition. */
export interface McpTool {
  name: string
  description: string
  inputSchema: McpInputSchema
  handler: McpToolHandler
}
