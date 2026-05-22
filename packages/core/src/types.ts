// KOBEN — core type definitions. The event schema is the contract every other
// package (replay, mcp, tracing) is built on. Keep it small and stable.

/** Every kind of event KOBEN can emit. */
export type KobenEventType =
  | 'session.start'
  | 'session.end'
  | 'step.start'
  | 'step.end'
  | 'step.error'
  | 'cost'
  | 'guard.trip'
  | 'stop'
  | 'resume'

/** Why a guard tripped. */
export type GuardKind =
  | 'loop.repeat'
  | 'loop.cycle'
  | 'budget'
  | 'cost'
  | 'cost.step'
  | 'manual'

/**
 * A single immutable event on the KOBEN timeline. Everything that happens —
 * a step, a cost report, a guard trip — is one of these. Events are the unit
 * of replay, tracing and audit.
 */
export interface KobenEvent {
  /** Unique event id. */
  id: string
  /** Monotonic sequence number within the session (0, 1, 2…). */
  seq: number
  /** Epoch milliseconds. */
  ts: number
  /** Session this event belongs to. */
  sessionId: string
  /** Event kind. */
  type: KobenEventType
  /** Human-readable step / action name (for step.* events). */
  name?: string
  /** Id of the step this event describes (pairs start/end/error/cost). */
  stepId?: string
  /** Id of the enclosing step, if this step ran inside another. */
  parentId?: string
  /** Wall-clock duration of a finished step, in ms. */
  durationMs?: number
  /** Cost units attributed to this event. */
  cost?: number
  /** Guard kind, for guard.trip events. */
  kind?: GuardKind
  /** Human-readable reason (guard trips, stops). */
  reason?: string
  /** Error message, for step.error events. */
  error?: string
  /** Free-form caller metadata. */
  meta?: Record<string, unknown>
}

/** A sink receives every event as it is emitted (used by replay recorders). */
export type KobenSink = (event: KobenEvent) => void

/** What KOBEN does when a guard trips. */
export type TripPolicy = 'stop' | 'warn'

/**
 * Configuration passed to `koben.enable()`. Every field is optional — KOBEN
 * works immediately with safe defaults.
 */
export interface KobenConfig {
  /** Hard ceiling on total steps in one session. Default 500. */
  maxSteps?: number
  /** Trip if the same step name repeats this many times in the window. Default 12. */
  maxRepeats?: number
  /** Sliding window (recent steps) used for loop detection. Default 40. */
  loopWindow?: number
  /**
   * Hard ceiling on accumulated cost units. The unit is yours — tokens, USD
   * cents, requests. Default 1_000_000.
   */
  maxCost?: number
  /** Trip if a single step reports more cost than this. Default Infinity. */
  maxStepCost?: number
  /** What to do when a guard trips. Default 'stop'. */
  onTrip?: TripPolicy
  /** Receives every event — wire a replay recorder here. */
  sink?: KobenSink
  /** Suppress KOBEN's console warnings. Default false. */
  quiet?: boolean
}

/** A node in the execution trace tree. */
export interface TraceNode {
  id: string
  name: string
  startTs: number
  durationMs: number | null
  status: 'running' | 'ok' | 'error'
  cost: number
  error?: string
  children: TraceNode[]
}

/** A guard trip, summarised. */
export interface TripSummary {
  kind: GuardKind
  reason: string
  ts: number
}

/** A compact, human-friendly snapshot of a session. */
export interface KobenReport {
  sessionId: string
  status: 'running' | 'stopped'
  steps: number
  errors: number
  totalCost: number
  durationMs: number
  topSteps: Array<{ name: string; count: number }>
  trips: TripSummary[]
}
