// KOBEN — event bus. A tiny synchronous, in-process typed emitter. The whole
// runtime is event-driven: guards, tracing and replay all just listen here.
import type { KobenEvent, KobenEventType } from './types.js'

type Handler = (event: KobenEvent) => void
/** Subscribe to one event type, or '*' for every event. */
export type BusTopic = KobenEventType | '*'

export class EventBus {
  private readonly handlers = new Map<BusTopic, Set<Handler>>()

  /** Subscribe. Returns an unsubscribe function. */
  on(topic: BusTopic, handler: Handler): () => void {
    let set = this.handlers.get(topic)
    if (!set) {
      set = new Set()
      this.handlers.set(topic, set)
    }
    set.add(handler)
    return () => {
      this.handlers.get(topic)?.delete(handler)
    }
  }

  /** Emit an event to its type listeners and to '*' listeners. */
  emit(event: KobenEvent): void {
    dispatch(this.handlers.get(event.type), event)
    dispatch(this.handlers.get('*'), event)
  }

  /** Remove every listener. */
  clear(): void {
    this.handlers.clear()
  }
}

function dispatch(set: Set<Handler> | undefined, event: KobenEvent): void {
  if (!set) return
  for (const handler of set) {
    try {
      handler(event)
    } catch {
      // A listener must never break the protected execution it observes.
    }
  }
}
