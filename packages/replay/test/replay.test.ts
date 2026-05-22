import { test } from 'node:test'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { rmSync } from 'node:fs'
import { Koben } from '@koben/core'
import { Recorder, Player, toJSONL, fromJSONL } from '../src/index.js'

async function runSession(): Promise<Recorder> {
  const recorder = new Recorder()
  const k = new Koben().enable({ quiet: true, sink: recorder.sink, maxRepeats: 4 })
  try {
    for (let i = 0; i < 20; i++) {
      await k.guard('agent:retry', () => i)
    }
  } catch {
    // expected — the loop guard trips
  }
  return recorder
}

test('recorder captures the event stream', async () => {
  const recorder = await runSession()
  assert.ok(recorder.size > 0)
  assert.equal(recorder.events[0]!.type, 'session.start')
})

test('JSONL round-trips losslessly', async () => {
  const recorder = await runSession()
  const restored = fromJSONL(toJSONL(recorder.events))
  assert.deepEqual(restored, recorder.events)
})

test('player rebuilds the summary and finds the trip', async () => {
  const recorder = await runSession()
  const player = Player.fromEvents(recorder.events)
  const summary = player.summary()
  assert.equal(summary.status, 'stopped')
  assert.ok(summary.steps > 0)
  assert.ok(player.trips().length >= 1)
  assert.equal(player.trips()[0]!.kind, 'loop.repeat')
})

test('player replays the timeline in order', async () => {
  const recorder = await runSession()
  const player = Player.fromEvents(recorder.events)
  const seqs: number[] = []
  await player.replay((e) => seqs.push(e.seq))
  const sorted = [...seqs].sort((a, b) => a - b)
  assert.deepEqual(seqs, sorted)
})

test('save and load a trace file', async () => {
  const recorder = await runSession()
  const path = join(tmpdir(), `koben-test-${Date.now()}.jsonl`)
  try {
    recorder.save(path)
    const player = Player.load(path)
    assert.equal(player.length, recorder.size)
    assert.equal(player.trace().children.length > 0, true)
  } finally {
    rmSync(path, { force: true })
  }
})
