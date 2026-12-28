import type { Figure, Pose, Prop } from './rig'

const standing: Pose = { hip: [95, 94], torso: 3, hand: [100, 95], foot: [95, 145] }
const hinged: Pose = { hip: [82, 101], torso: 72, hand: [114, 126], foot: [95, 145], head: -25 }
const bench: Prop = { kind: 'block', x: 44, y: 124, w: 80, h: 7 }
const romanChair: Prop[] = [
  { kind: 'rail', from: [90, 112], to: [90, 150] }, { kind: 'line', from: [84, 122], to: [102, 103] }, { kind: 'line', from: [50, 128], to: [60, 140] },
]
const seat: Prop = { kind: 'block', x: 62, y: 116, w: 34, h: 7 }
const seatBack: Prop = { kind: 'line', from: [67, 118], to: [58, 66] }
const stool: Prop = { kind: 'block', x: 82, y: 118, w: 36, h: 7 }

const seatedFront = { hip: [100, 110], torso: 0, foot: [114, 145] } as const

export const figures = {
  squat: {
    view: 'side', load: 'barbell',
    from: { hip: [95, 94], torso: 6, hand: [93, 63], foot: [97, 145] },
    to: { hip: [76, 122], torso: 38, hand: [95, 97], foot: [97, 145], head: -20 },
  },
  goblet: {
    view: 'side', load: 'dumbbell',
    from: { hip: [95, 94], torso: 2, hand: [112, 72], foot: [97, 145] },
    to: { hip: [77, 123], torso: 24, hand: [108, 102], foot: [97, 145], head: -12 },
  },
  legPress: {
    view: 'side',
    from: { hip: [72, 124], torso: -48, hand: [78, 124], foot: [94, 104], toe: -55, head: 14 },
    to: { hip: [72, 124], torso: -48, hand: [78, 124], foot: [112, 92], toe: -55, head: 14 },
    props: [{ kind: 'line', from: [74, 134], to: [34, 98] }, { kind: 'block', x: 58, y: 134, w: 36, h: 7 }, { kind: 'plate', angle: 35 }],
  },
  legExtension: {
    view: 'side', load: 'ankle',
    from: { hip: [80, 109], torso: -8, hand: [84, 112], foot: [107, 136], toe: 10 },
    to: { hip: [80, 109], torso: -8, hand: [84, 112], foot: [131, 104], toe: -50 },
    props: [seat, seatBack],
  },
  legCurl: {
    view: 'side', load: 'heel',
    from: { hip: [80, 109], torso: -8, hand: [84, 112], foot: [130, 108], toe: -45 },
    to: { hip: [80, 109], torso: -8, hand: [84, 112], foot: [98, 134], toe: 35 },
    props: [seat, seatBack],
  },
  hinge: { view: 'side', load: 'barbell', from: standing, to: hinged },
  deadlift: {
    view: 'side', load: 'bigbar',
    from: { hip: [76, 114], torso: 56, hand: [106, 130], foot: [95, 145], head: -25 },
    to: { ...standing, hand: [101, 95] },
  },
  swing: {
    view: 'side', load: 'dumbbell',
    from: { hip: [80, 104], torso: 62, hand: [88, 118], foot: [95, 145], head: -25 },
    to: { hip: [95, 94], torso: 0, hand: [131, 66], foot: [95, 145] },
  },
  hipThrust: {
    view: 'side', load: 'barbell',
    from: { hip: [92, 132], torso: -58, hand: [92, 122], foot: [122, 145], head: 35 },
    to: { hip: [97, 113], torso: -88, hand: [97, 103], foot: [122, 145], head: 35 },
    props: [{ kind: 'block', x: 36, y: 119, w: 32, h: 8 }],
  },
  bridge: {
    view: 'side',
    from: { hip: [91, 137], torso: -90, hand: [84, 146], foot: [118, 145], head: 12 },
    to: { hip: [89, 121], torso: -114, hand: [84, 146], foot: [118, 145], head: 36 },
    elbow: 1,
  },
  lunge: {
    view: 'side', load: 'dumbbell',
    from: { hip: [93, 103], torso: 3, hand: [97, 103], foot: [119, 145], foot2: [66, 142], toe2: 45 },
    to: { hip: [92, 121], torso: 6, hand: [98, 121], foot: [119, 145], foot2: [66, 142], toe2: 50 },
  },
  calfRaise: {
    view: 'side', load: 'dumbbell',
    from: { ...standing, hand: [98, 95] },
    to: { hip: [97, 86], torso: 3, hand: [100, 87], foot: [97, 137], toe: 48 },
  },
  abduction: {
    view: 'front', elbow: 1,
    from: { ...seatedFront, hand: [116, 106], foot: [107, 145] },
    to: { ...seatedFront, hand: [116, 106], foot: [138, 141] },
    props: [stool],
  },
  adduction: {
    view: 'front', elbow: 1,
    from: { ...seatedFront, hand: [116, 106], foot: [138, 141] },
    to: { ...seatedFront, hand: [116, 106], foot: [107, 145] },
    props: [stool],
  },
  kickback: {
    view: 'side',
    from: { hip: [95, 95], torso: 22, hand: [136, 78], foot: [97, 145], foot2: [102, 142] },
    to: { hip: [95, 95], torso: 28, hand: [136, 78], foot: [97, 145], foot2: [54, 124], toe2: 40 },
    props: [{ kind: 'rail', from: [140, 40], to: [140, 150] }, { kind: 'cable', from: [140, 143], to: 'foot2' }],
  },
  benchPress: {
    view: 'side', load: 'barbell',
    from: { hip: [112, 112], torso: -90, hand: [82, 96], foot: [136, 145], head: 8 },
    to: { hip: [112, 112], torso: -90, hand: [79, 75], foot: [136, 145], head: 8 },
    props: [bench],
  },
  inclinePress: {
    view: 'side', load: 'dumbbell',
    from: { hip: [100, 116], torso: -48, hand: [90, 80], foot: [126, 145], head: 8 },
    to: { hip: [100, 116], torso: -48, hand: [82, 56], foot: [126, 145], head: 8 },
    props: [{ kind: 'line', from: [98, 126], to: [60, 91] }, { kind: 'block', x: 90, y: 123, w: 30, h: 7 }],
  },
  pushUp: {
    view: 'side',
    from: { hip: [89, 123], torso: 68, hand: [126, 145], foot: [41, 143], toe: 70, head: -10 },
    to: { hip: [92, 135], torso: 83, hand: [126, 145], foot: [41, 143], toe: 70, head: -10 },
  },
  plank: {
    view: 'side',
    from: { hip: [91, 131], torso: 77, hand: [143, 145], foot: [41, 143], toe: 70, head: -8 },
    to: { hip: [91, 129], torso: 79, hand: [143, 145], foot: [41, 143], toe: 70, head: -8 },
  },
  fly: {
    view: 'front', elbow: 1, load: 'handle',
    from: { ...seatedFront, hand: [146, 78] },
    to: { ...seatedFront, hand: [105, 90] },
    props: [stool],
  },
  reverseFly: {
    view: 'front', elbow: 1, load: 'handle',
    from: { ...seatedFront, hand: [105, 90] },
    to: { ...seatedFront, hand: [146, 78] },
    props: [stool],
  },
  shoulderPress: {
    view: 'front', load: 'dumbbell',
    from: { ...seatedFront, hand: [130, 66] },
    to: { ...seatedFront, hand: [123, 42] },
    props: [stool],
  },
  lateralRaise: {
    view: 'front', elbow: 1, load: 'dumbbell',
    from: { hip: [100, 94], torso: 0, hand: [118, 96], foot: [108, 145] },
    to: { hip: [100, 94], torso: 0, hand: [147, 62], foot: [108, 145] },
  },
  facePull: {
    view: 'side', load: 'handle',
    from: { ...standing, hand: [133, 48] },
    to: { ...standing, torso: -3, hand: [112, 44] },
    props: [{ kind: 'rail', from: [176, 20], to: [176, 150] }, { kind: 'cable', from: [176, 44], to: 'hand' }],
  },
  pulldown: {
    view: 'front', load: 'widebar',
    from: { ...seatedFront, hand: [132, 48] },
    to: { ...seatedFront, hand: [130, 73] },
    props: [stool, { kind: 'rail', from: [66, 8], to: [134, 8] }],
  },
  pullUp: {
    view: 'front',
    from: { hip: [100, 98], torso: 0, hand: [130, 32], foot: [106, 148] },
    to: { hip: [100, 76], torso: 0, hand: [130, 32], foot: [106, 124] },
    props: [{ kind: 'rail', from: [52, 30], to: [148, 30] }],
  },
  seatedRow: {
    view: 'side', load: 'handle',
    from: { hip: [72, 124], torso: 10, hand: [114, 96], foot: [120, 131], toe: -60 },
    to: { hip: [72, 124], torso: -4, hand: [90, 103], foot: [120, 131], toe: -60 },
    props: [
      { kind: 'block', x: 44, y: 133, w: 62, h: 7 },
      { kind: 'rail', from: [176, 60], to: [176, 150] }, { kind: 'cable', from: [176, 100], to: 'hand' },
    ],
  },
  bentRow: {
    view: 'side', load: 'dumbbell',
    from: { hip: [82, 101], torso: 62, hand: [116, 121], foot: [95, 145], head: -20 },
    to: { hip: [82, 101], torso: 62, hand: [100, 101], foot: [95, 145], head: -20 },
  },
  curl: {
    view: 'side', load: 'dumbbell',
    from: { ...standing, hand: [103, 95] },
    to: { ...standing, hand: [114, 66] },
  },
  pushdown: {
    view: 'side', load: 'handle',
    from: { ...standing, torso: 8, hand: [120, 72] },
    to: { ...standing, torso: 8, hand: [108, 95] },
    props: [{ kind: 'rail', from: [128, 10], to: [128, 150] }, { kind: 'cable', from: [126, 14], to: 'hand' }],
  },
  overheadTriceps: {
    view: 'side', armsBehind: true, load: 'dumbbell',
    from: { ...standing, hand: [80, 44] },
    to: { ...standing, hand: [94, 21] },
  },
  crunch: {
    view: 'side', armsBehind: true,
    from: { hip: [104, 137], torso: -88, hand: [52, 130], foot: [130, 145], head: 10 },
    to: { hip: [104, 137], torso: -58, hand: [64, 104], foot: [130, 145], head: 22 },
  },
  deadBug: {
    view: 'side',
    from: { hip: [104, 137], torso: -90, hand: [70, 104], hand2: [70, 104], foot: [126, 116], foot2: [126, 116], head: 8, toe: -60 },
    to: { hip: [104, 137], torso: -90, hand: [70, 104], hand2: [34, 124], foot: [154, 134], foot2: [126, 116], head: 8, toe: -60 },
  },
  kneeRaise: {
    view: 'side', armsBehind: true,
    from: { hip: [98, 88], torso: 2, hand: [102, 16], foot: [98, 138], toe: 30 },
    to: { hip: [95, 87], torso: -4, hand: [102, 16], foot: [118, 102], toe: 20 },
    props: [{ kind: 'rail', from: [82, 14], to: [122, 14] }],
  },
  chestPress: {
    view: 'side', load: 'handle',
    from: { hip: [84, 107], torso: -5, hand: [96, 80], foot: [110, 145] },
    to: { hip: [84, 107], torso: -5, hand: [118, 74], foot: [110, 145] },
    props: [seat, seatBack, { kind: 'rail', from: [150, 40], to: [150, 150] }, { kind: 'cable', from: [150, 76], to: 'hand' }],
  },
  dumbbellPress: {
    view: 'side', load: 'dumbbell',
    from: { hip: [112, 112], torso: -90, hand: [84, 94], foot: [136, 145], head: 8 },
    to: { hip: [112, 112], torso: -90, hand: [79, 75], foot: [136, 145], head: 8 },
    props: [bench],
  },
  assistedPullUp: {
    view: 'front',
    from: { hip: [100, 94], torso: 0, hand: [130, 28], foot: [108, 136] },
    to: { hip: [100, 72], torso: 0, hand: [130, 28], foot: [108, 114] },
    props: [{ kind: 'rail', from: [52, 26], to: [148, 26] }, { kind: 'platform' }],
  },
  arnoldPress: {
    view: 'front', load: 'dumbbell',
    from: { ...seatedFront, hand: [113, 62] },
    to: { ...seatedFront, hand: [126, 42] },
    props: [stool],
  },
  frontRaise: {
    view: 'side', load: 'dumbbell',
    from: { ...standing, hand: [104, 95] },
    to: { ...standing, hand: [135, 58] },
  },
  concentrationCurl: {
    view: 'side', load: 'dumbbell',
    from: { hip: [80, 107], torso: 38, hand: [112, 114], foot: [112, 145] },
    to: { hip: [80, 107], torso: 38, hand: [122, 88], foot: [112, 145] },
    props: [{ kind: 'block', x: 58, y: 118, w: 38, h: 7 }],
  },
  backExtension: {
    view: 'side',
    from: { hip: [97, 93], torso: 128, hand: [112, 124], foot: [60, 129], toe: 30, head: -18 },
    to: { hip: [97, 93], torso: 45, hand: [124, 84], foot: [60, 129], toe: 30 },
    props: romanChair,
  },
  sideExtension: {
    view: 'side', facesViewer: true,
    from: { hip: [97, 93], torso: 92, hand: [118, 104], foot: [60, 129], toe: 30, head: 8 },
    to: { hip: [97, 93], torso: 30, hand: [104, 76], foot: [60, 129], toe: 30, head: -8 },
    props: romanChair,
  },
  singleArmRow: {
    view: 'side', load: 'dumbbell',
    from: { hip: [82, 101], torso: 70, hand: [112, 124], hand2: [130, 118], foot: [95, 145], head: -20 },
    to: { hip: [82, 101], torso: 70, hand: [98, 98], hand2: [130, 118], foot: [95, 145], head: -20 },
    props: [{ kind: 'block', x: 120, y: 121, w: 50, h: 7 }],
  },
  stepLunge: {
    view: 'side', load: 'dumbbell',
    from: { hip: [95, 94], torso: 2, hand: [98, 94], foot: [97, 145], foot2: [93, 145], toe2: 0 },
    to: { hip: [94, 119], torso: 4, hand: [99, 119], foot: [121, 145], foot2: [68, 142], toe2: 50 },
  },
  bulgarianSquat: {
    view: 'side', load: 'dumbbell',
    from: { hip: [92, 99], torso: 6, hand: [98, 99], foot: [110, 145], foot2: [54, 117], toe2: 75 },
    to: { hip: [89, 119], torso: 16, hand: [101, 119], foot: [110, 145], foot2: [54, 117], toe2: 75 },
    props: [{ kind: 'block', x: 32, y: 123, w: 34, h: 7 }],
  },
  vUp: {
    view: 'side', armsBehind: true,
    from: { hip: [100, 137], torso: -90, hand: [28, 131], foot: [151, 139], toe: -60, head: 6 },
    to: { hip: [100, 137], torso: -38, hand: [112, 100], foot: [133, 98], toe: -80 },
  },
  russianTwist: {
    view: 'front', load: 'ball', elbow: 1,
    from: { hip: [100, 134], torso: 7, hand: [138, 118], hand2: [124, 120], foot: [118, 145] },
    to: { hip: [100, 134], torso: -7, hand: [76, 120], hand2: [62, 118], foot: [118, 145] },
  },
  clamshell: {
    view: 'side', facesViewer: true,
    from: { hip: [100, 137], torso: -88, hand: [86, 128], foot: [134, 141], foot2: [135, 144], head: 14, knee: 0.25, knee2: 0.1 },
    to: { hip: [100, 137], torso: -88, hand: [86, 128], foot: [134, 141], foot2: [135, 144], head: 14, knee: 1.15, knee2: 0.1 },
  },
  legRaise: {
    view: 'side',
    from: { hip: [100, 137], torso: -90, hand: [98, 146], foot: [151, 137], toe: -70, head: 8 },
    to: { hip: [100, 137], torso: -90, hand: [98, 146], foot: [107, 86], toe: -80, head: 8 },
  },
  stepUp: {
    view: 'side', load: 'dumbbell',
    from: { hip: [90, 97], torso: 14, hand: [101, 97], foot: [118, 127], foot2: [84, 145] },
    to: { hip: [114, 76], torso: 3, hand: [118, 77], foot: [118, 127], foot2: [106, 127] },
    props: [{ kind: 'block', x: 100, y: 132, w: 44, h: 8 }],
  },
} satisfies Record<string, Figure>

export type FigureId = keyof typeof figures

export const findFigure = (id: string | undefined): Figure | undefined =>
  id === undefined ? undefined : (figures as Record<string, Figure>)[id]
