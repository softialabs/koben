// KOBEN — tiny, dependency-free id generator. Monotonic + random suffix so ids
// are unique within a process and roughly sortable by creation time.
let counter = 0

export function newId(prefix = 'k'): string {
  const time = Date.now().toString(36)
  const seq = (counter++).toString(36)
  const rand = Math.random().toString(36).slice(2, 6)
  return `${prefix}_${time}${seq}${rand}`
}
