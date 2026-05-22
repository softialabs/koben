import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventBus } from '../src/index.js'
import type { KobenEvent } from '../src/index.js'

function ev(type: KobenEvent['type'], seq: number): KobenEvent {
  return { id: `e${seq}`, seq, ts: Date.now(), sessionId: 's', type }
}

test('delivers events to type listeners', () => {
  const bus = new EventBus()
  const seen: string[] = []
  bus.on('step.start', (e) => seen.push(e.id))
  bus.emit(ev('step.start', 0))
  bus.emit(ev('step.end', 1))
  assert.deepEqual(seen, ['e0'])
})

test("'*' listener receives every event", () => {
  const bus = new EventBus()
  let count = 0
  bus.on('*', () => count++)
  bus.emit(ev('step.start', 0))
  bus.emit(ev('cost', 1))
  bus.emit(ev('stop', 2))
  assert.equal(count, 3)
})

test('unsubscribe stops delivery', () => {
  const bus = new EventBus()
  let count = 0
  const off = bus.on('step.start', () => count++)
  bus.emit(ev('step.start', 0))
  off()
  bus.emit(ev('step.start', 1))
  assert.equal(count, 1)
})

test('a throwing listener never breaks emit', () => {
  const bus = new EventBus()
  let reached = false
  bus.on('step.start', () => {
    throw new Error('boom')
  })
  bus.on('step.start', () => {
    reached = true
  })
  assert.doesNotThrow(() => bus.emit(ev('step.start', 0)))
  assert.equal(reached, true)
})
