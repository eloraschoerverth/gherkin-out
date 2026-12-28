import type { Figure, Pose } from './rig'

const beat = (hip: Pose['hip'], torso: number, hand: Pose['hand'], hand2: Pose['hand'], foot: Pose['foot'], foot2: Pose['foot'], head = 0): Pose =>
  ({ hip, torso, hand, hand2, foot, foot2, head })

/** Moves through its beats in a loop instead of between two poses. */
const beats: Pose[] = [
  beat([94, 98], -9, [140, 30], [62, 98], [110, 145], [84, 145], 8),
  beat([100, 103], 0, [134, 84], [66, 84], [112, 145], [88, 145]),
  beat([106, 98], 9, [138, 98], [60, 30], [116, 145], [90, 145], -8),
  beat([100, 103], 0, [134, 84], [66, 84], [112, 145], [88, 145]),
  beat([100, 84], 0, [136, 26], [64, 26], [124, 130], [76, 130]),
  beat([100, 104], 0, [128, 98], [72, 98], [114, 145], [86, 145]),
]

export const dance: Figure = { view: 'front', from: beats[0]!, to: beats[1]!, beats }
