import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Koben, isKobenStop } from '../src/index.js'

test('guard runs the function and returns its value', async () => {
  const k = new Koben().enable({ quiet: true })
  const out = await k.guard('tool:add', () => 2 + 3)
  assert.equal(out, 5)
  assert.equal(k.report().steps, 1)
})

test('loop detection halts a runaway repetition', async () => {
  const k = new Koben().enable({ quiet: true, maxRepeats: 4 })
  let runs = 0
  await assert.rejects(async () => {
    for (let i = 0; i < 50; i++) {
      await k.guard('agent:retry', () => {
        runs++
      })
    }
  }, (err: unknown) => isKobenStop(err))
  assert.ok(runs < 50, 'execution stopped before finishing the loop')
  assert.equal(k.isStopped(), true)
})

test('cost guard halts when the budget is exceeded', async () => {
  const k = new Koben().enable({ quiet: true, maxCost: 1000 })
  await assert.rejects(
    () => k.guard('llm:call', () => 'ok', { cost: 1500 }),
    (err: unknown) => isKobenStop(err),
  )
  assert.equal(k.report().status, 'stopped')
})

test('emergency stop blocks every later step', async () => {
  const k = new Koben().enable({ quiet: true })
  await k.guard('step:one', () => 1)
  k.stop('operator pulled the cord')
  await assert.rejects(
    () => k.guard('step:two', () => 2),
    (err: unknown) => isKobenStop(err),
  )
})

test('resume lifts an emergency stop', async () => {
  const k = new Koben().enable({ quiet: true })
  k.stop()
  k.resume()
  const out = await k.guard('step:again', () => 'back')
  assert.equal(out, 'back')
  assert.equal(k.isStopped(), false)
})

test("warn mode records a trip but keeps running", async () => {
  const k = new Koben().enable({ quiet: true, onTrip: 'warn', maxRepeats: 3 })
  for (let i = 0; i < 10; i++) {
    await k.guard('agent:loop', () => i)
  }
  assert.equal(k.isStopped(), false)
  assert.ok(k.report().trips.length > 0)
})

test('tracing nests guarded steps by async context', async () => {
  const k = new Koben().enable({ quiet: true })
  await k.guard('parent', async () => {
    await k.guard('child-a', () => 1)
    await k.guard('child-b', () => 2)
  })
  const trace = k.trace()
  assert.equal(trace.children.length, 1)
  const parent = trace.children[0]!
  assert.equal(parent.name, 'parent')
  assert.deepEqual(
    parent.children.map((c) => c.name),
    ['child-a', 'child-b'],
  )
})

test('step errors are traced but still thrown to the caller', async () => {
  const k = new Koben().enable({ quiet: true })
  await assert.rejects(
    () => k.guard('tool:flaky', () => {
      throw new Error('network down')
    }),
    /network down/,
  )
  assert.equal(k.report().errors, 1)
  assert.equal(k.isStopped(), false)
})

test('report surfaces the hottest steps', async () => {
  const k = new Koben().enable({ quiet: true, onTrip: 'warn' })
  for (let i = 0; i < 5; i++) await k.guard('hot', () => i)
  await k.guard('cold', () => 0)
  const top = k.report().topSteps[0]!
  assert.equal(top.name, 'hot')
  assert.equal(top.count, 5)
})
