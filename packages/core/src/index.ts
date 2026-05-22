// KOBEN core — a lightweight AI execution protection layer.
//
//   import { koben } from '@koben/core'
//   koben.enable()
//
// You now have loop detection, a step budget, a cost guard, emergency stop,
// execution tracing and a replayable audit trail. Wrap your agent's actions:
//
//   const result = await koben.guard('tool:search', () => search(query))
//
export { Koben, koben } from './runtime.js'
export type { GuardOptions } from './runtime.js'

export { EventBus } from './bus.js'
export type { BusTopic } from './bus.js'

export { LoopDetector } from './loop.js'
export type { LoopVerdict } from './loop.js'

export { CostGuard } from './cost.js'
export type { CostVerdict } from './cost.js'

export { buildTrace } from './trace.js'
export { summarize } from './summarize.js'
export { newId } from './id.js'

export { KobenStopError, isKobenStop } from './errors.js'

export type {
  GuardKind,
  KobenConfig,
  KobenEvent,
  KobenEventType,
  KobenReport,
  KobenSink,
  TraceNode,
  TripPolicy,
  TripSummary,
} from './types.js'
