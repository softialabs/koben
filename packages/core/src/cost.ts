// KOBEN — cost guard. Tracks accumulated execution cost and stops the run
// before it burns through the budget. The "unit" is whatever the caller
// reports — tokens, USD cents, API calls — KOBEN just counts.

/** Result of adding cost to the guard. */
export interface CostVerdict {
  tripped: boolean
  kind?: 'cost' | 'cost.step'
  reason?: string
}

const OK: CostVerdict = { tripped: false }

export class CostGuard {
  private total = 0

  /**
   * @param maxCost     hard ceiling on accumulated cost
   * @param maxStepCost reject any single step costing more than this
   */
  constructor(
    private readonly maxCost: number,
    private readonly maxStepCost: number,
  ) {}

  /** Report cost. Returns a trip verdict — the total is still updated either way. */
  add(units: number): CostVerdict {
    const amount = Number.isFinite(units) && units > 0 ? units : 0

    if (amount > this.maxStepCost) {
      return {
        tripped: true,
        kind: 'cost.step',
        reason: `single step cost ${amount} exceeds per-step limit ${this.maxStepCost}`,
      }
    }

    this.total += amount
    if (this.total > this.maxCost) {
      return {
        tripped: true,
        kind: 'cost',
        reason: `accumulated cost ${this.total} exceeds budget ${this.maxCost}`,
      }
    }
    return OK
  }

  /** Total cost accumulated so far. */
  get spent(): number {
    return this.total
  }

  reset(): void {
    this.total = 0
  }
}
