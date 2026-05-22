// KOBEN — session summary. Reduces an event log to a compact, human-friendly
// report. Pure: the same function powers `koben.report()` and replay summaries.
import type { KobenEvent, KobenReport, TripSummary } from './types.js'

/** Reduce an event log to a KobenReport. */
export function summarize(events: KobenEvent[]): KobenReport {
  let steps = 0
  let errors = 0
  let totalCost = 0
  let stopped = false
  let sessionId = ''
  const counts = new Map<string, number>()
  const trips: TripSummary[] = []

  for (const e of events) {
    if (e.sessionId) sessionId = e.sessionId
    switch (e.type) {
      case 'step.start':
        steps++
        if (e.name) counts.set(e.name, (counts.get(e.name) ?? 0) + 1)
        break
      case 'step.error':
        errors++
        break
      case 'cost':
        if (e.cost) totalCost += e.cost
        break
      case 'guard.trip':
        trips.push({ kind: e.kind ?? 'manual', reason: e.reason ?? '', ts: e.ts })
        break
      case 'stop':
        stopped = true
        break
      case 'resume':
        stopped = false
        break
      default:
        break
    }
  }

  const first = events[0]
  const last = events[events.length - 1]
  const topSteps = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }))

  return {
    sessionId,
    status: stopped ? 'stopped' : 'running',
    steps,
    errors,
    totalCost,
    durationMs: first && last ? last.ts - first.ts : 0,
    topSteps,
    trips,
  }
}
