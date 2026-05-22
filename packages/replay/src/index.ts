// @koben/replay — record and replay KOBEN execution traces.
//
//   import { koben } from '@koben/core'
//   import { Recorder, Player } from '@koben/replay'
//
//   const recorder = new Recorder()
//   koben.enable({ sink: recorder.sink })
//   // …run your agent…
//   recorder.save('run.koben.jsonl')
//
//   const player = Player.load('run.koben.jsonl')
//   console.log(player.summary())
//   console.log(player.trips())
//
export { Recorder } from './recorder.js'
export { Player } from './player.js'
export type { ReplayOptions } from './player.js'
export { toJSONL, fromJSONL } from './format.js'
