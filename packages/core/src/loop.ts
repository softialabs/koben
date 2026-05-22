// KOBEN — loop detection. Runaway AI agents fail in two shapes:
//   1. repetition — the same action fired again and again;
//   2. cycles     — a short pattern of actions (A → B → A → B …) on repeat.
// The detector keeps a small sliding window of recent step names and reports
// a verdict on every push. Pure and cheap — O(window) per step.

/** Result of feeding one step name to the detector. */
export interface LoopVerdict {
  tripped: boolean
  kind?: 'loop.repeat' | 'loop.cycle'
  reason?: string
}

const OK: LoopVerdict = { tripped: false }

export class LoopDetector {
  private readonly recent: string[] = []

  /**
   * @param window     how many recent step names to remember
   * @param maxRepeats trip once one name appears this many times in the window
   */
  constructor(
    private readonly window: number,
    private readonly maxRepeats: number,
  ) {}

  /** Record a step name and check for a loop. */
  push(name: string): LoopVerdict {
    this.recent.push(name)
    if (this.recent.length > this.window) this.recent.shift()

    let count = 0
    for (const n of this.recent) if (n === name) count++
    if (count >= this.maxRepeats) {
      return {
        tripped: true,
        kind: 'loop.repeat',
        reason: `step "${name}" repeated ${count}× within the last ${this.recent.length} steps`,
      }
    }

    const cycle = detectCycle(this.recent)
    if (cycle) return { tripped: true, kind: 'loop.cycle', reason: cycle }

    return OK
  }

  /** How many distinct step names are currently in the window. */
  get distinct(): number {
    return new Set(this.recent).size
  }

  reset(): void {
    this.recent.length = 0
  }
}

/**
 * Look for a cyclic pattern at the tail of the buffer: a period `p` (2..6)
 * whose last three blocks are identical. Period 1 is intentionally excluded —
 * that case is already covered by the repetition rule.
 */
function detectCycle(buf: string[]): string | null {
  for (let p = 2; p <= 6; p++) {
    if (buf.length < p * 3) continue
    const a = buf.slice(-p)
    // A block of one repeated name is repetition, not a cycle — the
    // repetition rule owns that case. A real cycle has ≥ 2 distinct steps.
    if (new Set(a).size < 2) continue
    const b = buf.slice(-2 * p, -p)
    const c = buf.slice(-3 * p, -2 * p)
    if (sameSeq(a, b) && sameSeq(b, c)) {
      return `cyclic pattern [${a.join(' → ')}] repeated 3×`
    }
  }
  return null
}

function sameSeq(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}
