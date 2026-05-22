// KOBEN — error types. A KobenStopError is thrown to halt a runaway execution;
// catching it lets a caller fail gracefully instead of looping forever.
import type { GuardKind } from './types.js'

/** Thrown when KOBEN halts execution — a guard tripped, or `koben.stop()` was called. */
export class KobenStopError extends Error {
  /** Marks the error as originating from KOBEN. */
  readonly koben = true
  readonly kind: GuardKind
  readonly reason: string

  constructor(reason: string, kind: GuardKind = 'manual') {
    super(`[koben] execution halted — ${reason}`)
    this.name = 'KobenStopError'
    this.kind = kind
    this.reason = reason
  }
}

/** Type guard: was this error raised by KOBEN's protection layer? */
export function isKobenStop(err: unknown): err is KobenStopError {
  return err instanceof KobenStopError
}
