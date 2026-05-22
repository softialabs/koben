// KOBEN — execution tracing. Folds the flat event log into a span tree so a
// developer can see exactly what their agent did, nested, with timings and
// cost. Built from events alone — works live or on a replayed trace.
import type { KobenEvent, TraceNode } from './types.js'

/** Fold an event log into a trace tree rooted at a synthetic session node. */
export function buildTrace(events: KobenEvent[]): TraceNode {
  const first = events[0]
  const last = events[events.length - 1]
  const root: TraceNode = {
    id: 'root',
    name: 'session',
    startTs: first ? first.ts : Date.now(),
    durationMs: first && last ? last.ts - first.ts : null,
    status: 'running',
    cost: 0,
    children: [],
  }

  const byId = new Map<string, TraceNode>()

  for (const e of events) {
    if (!e.stepId) continue
    if (e.type === 'step.start') {
      const node: TraceNode = {
        id: e.stepId,
        name: e.name ?? 'step',
        startTs: e.ts,
        durationMs: null,
        status: 'running',
        cost: 0,
        children: [],
      }
      byId.set(e.stepId, node)
      const parent = e.parentId ? byId.get(e.parentId) : undefined
      ;(parent ?? root).children.push(node)
    } else if (e.type === 'step.end') {
      const node = byId.get(e.stepId)
      if (node && node.status !== 'error') {
        node.durationMs = e.durationMs ?? 0
        node.status = 'ok'
      }
    } else if (e.type === 'step.error') {
      const node = byId.get(e.stepId)
      if (node) {
        node.durationMs = e.durationMs ?? 0
        node.status = 'error'
        node.error = e.error
      }
    } else if (e.type === 'cost' && e.cost) {
      const node = byId.get(e.stepId)
      if (node) node.cost += e.cost
    }
  }

  rollUpCost(root)
  return root
}

/** Sum each node's own cost with all of its descendants'. */
function rollUpCost(node: TraceNode): number {
  let total = node.cost
  for (const child of node.children) total += rollUpCost(child)
  node.cost = total
  return total
}
