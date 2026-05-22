import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Koben, isKobenStop } from '@koben/core'
import { guardTool, guardTools, kobenControlTools } from '../src/index.js'
import type { McpTool } from '../src/index.js'

function echoTool(): McpTool {
  return {
    name: 'echo',
    description: 'Echo the input.',
    inputSchema: { type: 'object', properties: { text: { type: 'string' } } },
    handler: (args) => ({ content: [{ type: 'text', text: String(args.text ?? '') }] }),
  }
}

test('a guarded tool still works normally', async () => {
  const runtime = new Koben().enable({ quiet: true })
  const tool = guardTool(echoTool(), { runtime })
  const result = await tool.handler({ text: 'hello' })
  assert.equal(result.content[0]!.text, 'hello')
  assert.equal(runtime.report().steps, 1)
})

test('a guarded tool trips the loop guard under runaway calls', async () => {
  const runtime = new Koben().enable({ quiet: true, maxRepeats: 5 })
  const tool = guardTool(echoTool(), { runtime })
  await assert.rejects(async () => {
    for (let i = 0; i < 30; i++) await tool.handler({ text: 'x' })
  }, (err: unknown) => isKobenStop(err))
})

test('guardTools applies a per-call cost', async () => {
  const runtime = new Koben().enable({ quiet: true, maxCost: 1000 })
  const [tool] = guardTools([echoTool()], { runtime, cost: 600 })
  await tool!.handler({ text: 'a' })
  await assert.rejects(
    async () => {
      await tool!.handler({ text: 'b' })
    },
    (err: unknown) => isKobenStop(err),
  )
})

test('control tools expose report and emergency stop', async () => {
  const runtime = new Koben().enable({ quiet: true })
  const tools = kobenControlTools(runtime)
  const names = tools.map((t) => t.name)
  assert.deepEqual(names, ['koben_report', 'koben_trace', 'koben_emergency_stop', 'koben_resume'])

  const stop = tools.find((t) => t.name === 'koben_emergency_stop')!
  await stop.handler({ reason: 'test halt' })
  assert.equal(runtime.isStopped(), true)

  const resume = tools.find((t) => t.name === 'koben_resume')!
  await resume.handler({})
  assert.equal(runtime.isStopped(), false)
})
