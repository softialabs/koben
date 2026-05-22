// KOBEN replay — JSONL format. One JSON event per line: append-friendly,
// grep-friendly, diff-friendly. The natural shape for an AI audit trail.
import type { KobenEvent } from '@koben/core'

/** Serialise an event log to JSONL (newline-delimited JSON). */
export function toJSONL(events: KobenEvent[]): string {
  return events.map((event) => JSON.stringify(event)).join('\n')
}

/** Parse a JSONL string back into an event log. Blank lines are skipped. */
export function fromJSONL(text: string): KobenEvent[] {
  const events: KobenEvent[] = []
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.length === 0) continue
    events.push(JSON.parse(trimmed) as KobenEvent)
  }
  return events
}
