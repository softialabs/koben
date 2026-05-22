// KOBEN replay — recorder. Captures every event KOBEN emits so a run can be
// replayed, audited or shipped to a teammate. Wire it in one line:
//
//   const recorder = new Recorder()
//   koben.enable({ sink: recorder.sink })
//
import { writeFileSync, appendFileSync } from 'node:fs'
import type { KobenEvent } from '@koben/core'
import { toJSONL } from './format.js'

export class Recorder {
  private readonly log: KobenEvent[] = []

  /** Pass this to `koben.enable({ sink })` — it receives every event. */
  readonly sink = (event: KobenEvent): void => {
    this.log.push(event)
  }

  /** A copy of every recorded event. */
  get events(): KobenEvent[] {
    return [...this.log]
  }

  /** How many events have been recorded. */
  get size(): number {
    return this.log.length
  }

  /** The recording as a JSONL string. */
  toJSONL(): string {
    return toJSONL(this.log)
  }

  /** Write the recording to a `.koben.jsonl` file. */
  save(path: string): void {
    writeFileSync(path, this.toJSONL() + '\n', 'utf8')
  }

  /** Append a single event to a file — for long-lived, streaming audit logs. */
  static appendTo(path: string): (event: KobenEvent) => void {
    return (event: KobenEvent) => {
      appendFileSync(path, JSON.stringify(event) + '\n', 'utf8')
    }
  }

  /** Drop everything recorded so far. */
  clear(): void {
    this.log.length = 0
  }
}
