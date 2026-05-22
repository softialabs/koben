import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LoopDetector } from '../src/index.js'

test('does not trip on healthy, varied steps', () => {
  const d = new LoopDetector(40, 5)
  for (const name of ['plan', 'search', 'read', 'write', 'verify']) {
    assert.equal(d.push(name).tripped, false)
  }
})

test('trips on simple repetition', () => {
  const d = new LoopDetector(40, 5)
  let last = d.push('retry')
  for (let i = 0; i < 4; i++) last = d.push('retry')
  assert.equal(last.tripped, true)
  assert.equal(last.kind, 'loop.repeat')
})

test('trips on a cyclic A → B pattern', () => {
  const d = new LoopDetector(40, 99) // repeat rule disabled — isolate cycle rule
  const seq = ['call', 'wait', 'call', 'wait', 'call', 'wait']
  let verdict = d.push(seq[0]!)
  for (let i = 1; i < seq.length; i++) verdict = d.push(seq[i]!)
  assert.equal(verdict.tripped, true)
  assert.equal(verdict.kind, 'loop.cycle')
})

test('reset clears the window', () => {
  const d = new LoopDetector(40, 3)
  d.push('x')
  d.push('x')
  d.reset()
  assert.equal(d.push('x').tripped, false)
  assert.equal(d.push('x').tripped, false)
  assert.equal(d.push('x').tripped, true)
})
