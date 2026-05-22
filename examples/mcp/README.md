# KOBEN MCP example

A Model Context Protocol toolset, guarded by KOBEN in one wrapper. A buggy
agent calls the same tool in a loop — KOBEN catches it and stops the run.
Then the agent host inspects what happened through `koben_report`, one of
KOBEN's own MCP control tools.

```bash
npm install
npm run start -w @koben-examples/mcp
```

## Use it in your own project

```ts
import { guardTools, kobenControlTools } from '@koben/mcp'

// 1. guard every tool you expose — loop check + cost + trace, one call
const safeTools = guardTools(myTools, { cost: 1000 })

// 2. hand the agent host an off switch: koben_report / koben_trace /
//    koben_emergency_stop / koben_resume, all as MCP tools
const controlTools = kobenControlTools()

// register safeTools + controlTools on your MCP server
server.setTools([...safeTools, ...controlTools])
```

`@koben/mcp` imports no MCP SDK — it only uses the tool *shape*
(`{ name, description, inputSchema, handler }`), so it also fits the OpenAI
Agents SDK and anything else MCP-compatible.
