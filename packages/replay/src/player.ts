// KOBEN replay — player. Loads a recorded trace and lets you walk it: re-emit
// the timeline, rebuild the trace tree, recompute the summary, or jump
// straight to what went wrong. This is the post-mortem tool for AI agents.
import { readFileSync } from 'node:fs'
import { summarize, buildTrace } from '@koben/core'
import type { KobenEvent, KobenReport, TraceNode } from '@koben/core'
import { fromJSONL } from './format.js'

/** Options for `Player.replay()`. */
export interface ReplayOptions {
  /** Re-emit at original wall-clock speed (insert the real delays). Default false. */
  realtime?: boolean
  /** Cap any single inter-event delay, in ms. Default 1000. */
  maxDelayMs?: number
}

export class Player {
  constructor(private readonly log: KobenEvent[]) {}

  /** Load a trace from a JSONL string. */
  static fromJSONL(text: string): Player {
    return new Player(fromJSONL(text))
  }

  /** Load a trace from a `.koben.jsonl` file. */
  static load(path: string): Player {
    return new Player(fromJSONL(readFileSync(path, 'utf8')))
  }

  /** Wrap an in-memory event log (e.g. `koben.events()`). */
  static fromEvents(events: KobenEvent[]): Player {
    return new Player([...events])
  }

  /** A copy of every event in the trace. */
  get events(): KobenEvent[] {
    return [...this.log]
  }

  /** Number of events in the trace. */
  get length(): number {
    return this.log.length
  }

  /** Re-emit every event, in order, to `handler`. */
  async replay(handler: (event: KobenEvent) => void, opts: ReplayOptions = {}): Promise<void> {
    const cap = opts.maxDelayMs ?? 1000
    let prevTs: number | null = null
    for (const event of this.log) {
      if (opts.realtime && prevTs !== null) {
        const delay = Math.min(cap, Math.max(0, event.ts - prevTs))
        if (delay > 0) await sleep(delay)
      }
      prevTs = event.ts
      handler(event)
    }
  }

  /** Recompute the session summary from the recorded events. */
  summary(): KobenReport {
    return summarize(this.log)
  }

  /** Rebuild the execution trace tree. */
  trace(): TraceNode {
    return buildTrace(this.log)
  }

  /** Every event matching a predicate. */
  find(predicate: (event: KobenEvent) => boolean): KobenEvent[] {
    return this.log.filter(predicate)
  }

  /** The guard trips — the "what went wrong" view of the run. */
  trips(): KobenEvent[] {
    return this.log.filter((event) => event.type === 'guard.trip')
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
