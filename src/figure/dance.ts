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

const stride = (hip: Pose['hip'], foot: Pose['foot'], foot2: Pose['foot'], toe: number, toe2: number, hand: Pose['hand'], hand2: Pose['hand']): Pose =>
  ({ hip, torso: 9, foot, foot2, toe, toe2, hand, hand2 })

const strides: Pose[] = [
  stride([98, 101], [124, 139], [66, 130], -15, 60, [86, 86], [130, 76]),
  stride([98, 97], [98, 145], [82, 122], 0, 50, [106, 92], [112, 90]),
  stride([98, 101], [66, 130], [124, 139], 60, -15, [130, 76], [86, 86]),
  stride([98, 97], [82, 122], [98, 145], 50, 0, [112, 90], [106, 92]),
]

export const run: Figure = { view: 'side', from: strides[0]!, to: strides[1]!, beats: strides, beatMs: 170 }
