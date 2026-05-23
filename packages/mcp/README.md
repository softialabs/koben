# @koben/mcp

MCP-compatible execution protection. Guard [Model Context Protocol](https://modelcontextprotocol.io)
tools with [KOBEN](https://github.com/softialabs/koben).

```bash
npm install @koben/mcp
```

## Guard your MCP tools

Every guarded tool call flows through KOBEN's loop, budget and cost guards and
lands in the trace — an agent calling tools over MCP cannot run away.

```ts
import { koben } from '@koben/core'
import { guardTools } from '@koben/mcp'

koben.enable({ maxCost: 100_000 })

const safeTools = guardTools(myTools, { cost: 1000 })
// register safeTools on your MCP server as usual
```

## Expose KOBEN as MCP tools

Let the agent's host inspect a run and pull the cord:

```ts
import { kobenControlTools } from '@koben/mcp'

const controls = kobenControlTools()
// koben_report · koben_trace · koben_emergency_stop · koben_resume
```

## Zero MCP-SDK dependency

`@koben/mcp` mirrors the MCP `Tool` shape (`name`, `description`, `inputSchema`,
`handler`) without importing the MCP SDK — so it stays lightweight and works
with any MCP server version.

MIT licensed. Part of the [KOBEN](https://github.com/softialabs/koben) monorepo.
