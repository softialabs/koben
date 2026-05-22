// KOBEN — the runtime. This is the object behind `koben.enable()`. It owns the
// session, the event log, the guards and the async step context. Every public
// method is event-driven: it emits, the bus fans out, replay/tracing follow.
import { AsyncLocalStorage } from 'node:async_hooks'
import { newId } from './id.js'
import { EventBus, type BusTopic } from './bus.js'
import { LoopDetector } from './loop.js'
import { CostGuard } from './cost.js'
import { buildTrace } from './trace.js'
import { summarize } from './summarize.js'
import { KobenStopError } from './errors.js'
import type {
  GuardKind,
  KobenConfig,
  KobenEvent,
  KobenEventType,
  KobenReport,
  KobenSink,
  TraceNode,
  TripPolicy,
} from './types.js'

interface ResolvedConfig {
  maxSteps: number
  maxRepeats: number
  loopWindow: number
  maxCost: number
  maxStepCost: number
  onTrip: TripPolicy
  sink: KobenSink | null
  quiet: boolean
}

const DEFAULTS: ResolvedConfig = {
  maxSteps: 500,
  maxRepeats: 12,
  loopWindow: 40,
  maxCost: 1_000_000,
  maxStepCost: Number.POSITIVE_INFINITY,
  onTrip: 'stop',
  sink: null,
  quiet: false,
}

interface StepContext {
  stepId: string
}

/** Options for a single guarded step. */
export interface GuardOptions {
  /** Cost units this step is expected (or known) to consume. */
  cost?: number
  /** Free-form metadata attached to the step. */
  meta?: Record<string, unknown>
}

/**
 * The KOBEN runtime. Use the shared `koben` singleton — or construct your own
 * `Koben()` for an isolated session (handy in tests).
 */
export class Koben {
  private cfg: ResolvedConfig = { ...DEFAULTS }
  private lastConfig: KobenConfig = {}
  private bus = new EventBus()
  private loop = new LoopDetector(DEFAULTS.loopWindow, DEFAULTS.maxRepeats)
  private costGuard = new CostGuard(DEFAULTS.maxCost, DEFAULTS.maxStepCost)
  private readonly als = new AsyncLocalStorage<StepContext>()
  private log: KobenEvent[] = []
  private sessionId = ''
  private seq = 0
  private enabled = false
  private stopped = false
  private stopReason = ''
  private stepCount = 0

  /**
   * Turn KOBEN on. Optional — the first `guard()`/`step()`/`cost()` call will
   * auto-enable with defaults. Calling `enable()` again starts a fresh session.
   *
   *   koben.enable()
   *   koben.enable({ maxCost: 50_000, maxRepeats: 8 })
   */
  enable(config: KobenConfig = {}): this {
    this.lastConfig = config
    this.cfg = {
      maxSteps: config.maxSteps ?? DEFAULTS.maxSteps,
      maxRepeats: config.maxRepeats ?? DEFAULTS.maxRepeats,
      loopWindow: config.loopWindow ?? DEFAULTS.loopWindow,
      maxCost: config.maxCost ?? DEFAULTS.maxCost,
      maxStepCost: config.maxStepCost ?? DEFAULTS.maxStepCost,
      onTrip: config.onTrip ?? DEFAULTS.onTrip,
      sink: config.sink ?? null,
      quiet: config.quiet ?? DEFAULTS.quiet,
    }
    this.bus.clear()
    this.loop = new LoopDetector(this.cfg.loopWindow, this.cfg.maxRepeats)
    this.costGuard = new CostGuard(this.cfg.maxCost, this.cfg.maxStepCost)
    this.log = []
    this.seq = 0
    this.stepCount = 0
    this.stopped = false
    this.stopReason = ''
    this.enabled = true
    this.sessionId = newId('sess')
    this.emit('session.start', {})
    return this
  }

  /** Restart the session with the same configuration. */
  reset(): this {
    return this.enable(this.lastConfig)
  }

  /**
   * Run `fn` as a protected, traced step. KOBEN checks the loop, budget and
   * cost guards around it. If a guard trips (and `onTrip` is `'stop'`), a
   * `KobenStopError` is thrown instead of running `fn`.
   *
   *   const data = await koben.guard('tool:search', () => search(q))
   */
  async guard<T>(name: string, fn: () => T | Promise<T>, opts: GuardOptions = {}): Promise<T> {
    this.ensureEnabled()
    this.assertRunning()
    this.checkBudget()
    this.checkLoop(name)

    const stepId = newId('s')
    const parentId = this.als.getStore()?.stepId
    this.emit('step.start', { stepId, parentId, name, meta: opts.meta })
    const startedAt = Date.now()

    try {
      const result = (await this.als.run({ stepId }, () => Promise.resolve(fn()))) as T
      this.emit('step.end', { stepId, parentId, name, durationMs: Date.now() - startedAt })
      if (opts.cost !== undefined) this.recordCost(opts.cost, stepId)
      return result
    } catch (err) {
      if (err instanceof KobenStopError) throw err
      this.emit('step.error', {
        stepId,
        parentId,
        name,
        durationMs: Date.now() - startedAt,
        error: errorMessage(err),
      })
      throw err
    }
  }

  /**
   * Register a step you cannot easily wrap (e.g. inside a tight `while` loop).
   * Runs the loop and budget guards without taking a callback.
   *
   *   while (!done) { koben.step('agent:iterate'); done = think() }
   */
  step(name: string, opts: GuardOptions = {}): void {
    this.ensureEnabled()
    this.assertRunning()
    this.checkBudget()
    this.checkLoop(name)

    const stepId = newId('s')
    const parentId = this.als.getStore()?.stepId
    this.emit('step.start', { stepId, parentId, name, meta: opts.meta })
    this.emit('step.end', { stepId, parentId, name, durationMs: 0 })
    if (opts.cost !== undefined) this.recordCost(opts.cost, stepId)
  }

  /**
   * Report cost (tokens, USD cents, requests — your unit). Trips the cost
   * guard if the budget is exceeded.
   */
  cost(units: number, meta?: Record<string, unknown>): void {
    this.ensureEnabled()
    this.assertRunning()
    this.recordCost(units, this.als.getStore()?.stepId, meta)
  }

  /** Manual emergency stop. Every later `guard()`/`step()` throws immediately. */
  stop(reason = 'manual emergency stop'): void {
    this.ensureEnabled()
    this.doStop(reason, 'manual')
  }

  /** Lift an emergency stop and let execution continue. */
  resume(): void {
    if (!this.stopped) return
    this.stopped = false
    this.stopReason = ''
    this.emit('resume', {})
  }

  /** Is the session currently halted? */
  isStopped(): boolean {
    return this.stopped
  }

  /** Subscribe to events. Topic `'*'` receives everything. Returns an unsubscribe fn. */
  on(topic: BusTopic, handler: (event: KobenEvent) => void): () => void {
    return this.bus.on(topic, handler)
  }

  /** A compact, human-friendly snapshot of the session. */
  report(): KobenReport {
    const base = summarize(this.log)
    return { ...base, status: this.stopped ? 'stopped' : 'running' }
  }

  /** The execution trace as a nested span tree. */
  trace(): TraceNode {
    return buildTrace(this.log)
  }

  /** A copy of the full event log — feed this to `@koben/replay`. */
  events(): KobenEvent[] {
    return [...this.log]
  }

  /** The current session id. */
  get session(): string {
    return this.sessionId
  }

  // ── internals ─────────────────────────────────────────────────────────

  private ensureEnabled(): void {
    if (!this.enabled) this.enable()
  }

  private assertRunning(): void {
    if (this.stopped) {
      throw new KobenStopError(this.stopReason || 'session is stopped')
    }
  }

  private checkBudget(): void {
    this.stepCount++
    if (this.stepCount > this.cfg.maxSteps) {
      this.trip(
        'budget',
        `step budget exhausted — ${this.stepCount} steps exceed maxSteps ${this.cfg.maxSteps}`,
      )
    }
  }

  private checkLoop(name: string): void {
    const verdict = this.loop.push(name)
    if (verdict.tripped) {
      this.trip(verdict.kind ?? 'loop.repeat', verdict.reason ?? 'loop detected')
    }
  }

  private recordCost(units: number, stepId?: string, meta?: Record<string, unknown>): void {
    this.emit('cost', { cost: units, stepId, meta })
    const verdict = this.costGuard.add(units)
    if (verdict.tripped) {
      this.trip(verdict.kind ?? 'cost', verdict.reason ?? 'cost limit reached')
    }
  }

  private trip(kind: GuardKind, reason: string): void {
    this.emit('guard.trip', { kind, reason })
    if (this.cfg.onTrip === 'stop') {
      this.doStop(reason, kind)
      throw new KobenStopError(reason, kind)
    }
    if (!this.cfg.quiet) {
      console.warn(`[koben] guard tripped (${kind}): ${reason}`)
    }
  }

  private doStop(reason: string, kind: GuardKind): void {
    if (this.stopped) return
    this.stopped = true
    this.stopReason = reason
    this.emit('stop', { reason, kind })
    if (!this.cfg.quiet) {
      console.warn(`[koben] execution stopped — ${reason}`)
    }
  }

  private emit(type: KobenEventType, partial: Partial<KobenEvent>): KobenEvent {
    const event: KobenEvent = {
      id: newId('e'),
      seq: this.seq++,
      ts: Date.now(),
      sessionId: this.sessionId,
      type,
      ...partial,
    }
    // Keep events clean: an explicit `undefined` key would survive in memory
    // but vanish through JSON — which breaks lossless replay round-trips.
    for (const key of Object.keys(event) as Array<keyof KobenEvent>) {
      if (event[key] === undefined) delete event[key]
    }
    this.log.push(event)
    this.bus.emit(event)
    if (this.cfg.sink) {
      try {
        this.cfg.sink(event)
      } catch {
        // A sink must never break the protected execution it observes.
      }
    }
    return event
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

/** The shared KOBEN runtime. Import this and call `koben.enable()`. */
export const koben = new Koben()
