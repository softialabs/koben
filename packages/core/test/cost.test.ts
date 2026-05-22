import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CostGuard } from '../src/index.js'

test('accumulates cost under budget without tripping', () => {
  const g = new CostGuard(1000, Infinity)
  assert.equal(g.add(300).tripped, false)
  assert.equal(g.add(300).tripped, false)
  assert.equal(g.spent, 600)
})

test('trips when the accumulated budget is exceeded', () => {
  const g = new CostGuard(1000, Infinity)
  g.add(700)
  const verdict = g.add(700)
  assert.equal(verdict.tripped, true)
  assert.equal(verdict.kind, 'cost')
})

test('trips when a single step is too expensive', () => {
  const g = new CostGuard(1_000_000, 5000)
  const verdict = g.add(9000)
  assert.equal(verdict.tripped, true)
  assert.equal(verdict.kind, 'cost.step')
})

test('ignores negative and non-finite cost', () => {
  const g = new CostGuard(1000, Infinity)
  g.add(-50)
  g.add(Number.NaN)
  assert.equal(g.spent, 0)
})
