export type Point = readonly [x: number, y: number]

/** Canvas is 200 × 170, the floor sits at y = 150. */
export const FLOOR = 150
const TORSO = 36
const NECK = 20
const LIMB = { leg: 26, arm: 19 }

export interface Pose {
  hip: Point
  /** Lean in degrees from upright, positive to the right. */
  torso: number
  hand: Point
  foot: Point
  /** Only for the far limbs, when they do something else. */
  hand2?: Point
  foot2?: Point
  /** Extra head tilt in degrees. */
  head?: number
  /** Foot angle in degrees, 0 is flat. */
  toe?: number
  toe2?: number
  /** How far the knee shows out of line: 1 is side on, 0 points at the viewer. */
  knee?: number
  knee2?: number
}

export type Prop =
  | { kind: 'block'; x: number; y: number; w: number; h: number }
  | { kind: 'line'; from: Point; to: Point }
  | { kind: 'rail'; from: Point; to: Point }
  | { kind: 'cable'; from: Point; to: 'hand' | 'foot2' }
  | { kind: 'plate'; angle: number }
  /** Moves with the feet, for assisted pull-ups. */
  | { kind: 'platform' }
  /** The pedals follow the feet. */
  | { kind: 'bike'; crank: Point }
  | { kind: 'water'; y: number }
  | { kind: 'mat' }
  /** Held in the hands, looped around the feet. */
  | { kind: 'band' }

export type Load = 'barbell' | 'bigbar' | 'dumbbell' | 'handle' | 'widebar' | 'ankle' | 'heel' | 'ball'

export interface Figure {
  /** Front figures mirror one side; hand and foot describe the right one. */
  view: 'side' | 'front'
  from: Pose
  to: Pose
  /** Loops through these instead of going back and forth. */
  beats?: Pose[]
  beatMs?: number
  /** Moves evenly through the beats, for things that turn. */
  steady?: boolean
  face?: 'joy' | 'calm'
  sweat?: boolean
  goggles?: boolean
  /** Which way the elbow bends; -1 is backwards for hanging arms. */
  elbow?: 1 | -1
  load?: Load
  /** Draws the arms behind the head so they don't hide the face. */
  armsBehind?: boolean | 'upside-down'
  /** Side figures that look at the viewer, such as lying on one side. */
  facesViewer?: boolean
  props?: Prop[]
}

export interface Limb { root: Point; joint: Point; end: Point }

export interface Skeleton {
  hip: Point
  neck: Point
  head: Point
  headAngle: number
  arm: Limb
  leg: Limb
  farArm: Limb
  farLeg: Limb
  toe: number
  farToe: number
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixPoint = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const along = (from: Point, degrees: number, length: number): Point => {
  const angle = (degrees * Math.PI) / 180
  return [from[0] + Math.sin(angle) * length, from[1] - Math.cos(angle) * length]
}

/** Finds the elbow or knee between two fixed points. Out-of-reach ends are pulled in. */
export function bendLimb(root: Point, target: Point, bone: number, bend: number): Limb {
  const dx = target[0] - root[0]
  const dy = target[1] - root[1]
  const distance = Math.hypot(dx, dy) || 0.001
  const reach = Math.min(distance, bone * 2 - 0.1)
  const [ux, uy] = [dx / distance, dy / distance]
  const height = Math.sqrt(bone ** 2 - (reach / 2) ** 2) * bend
  return {
    root,
    joint: [root[0] + (ux * reach) / 2 + uy * height, root[1] + (uy * reach) / 2 - ux * height],
    end: [root[0] + ux * reach, root[1] + uy * reach],
  }
}

export function blend(a: Pose, b: Pose, t: number): Required<Pose> {
  return {
    hip: mixPoint(a.hip, b.hip, t),
    torso: mix(a.torso, b.torso, t),
    hand: mixPoint(a.hand, b.hand, t),
    foot: mixPoint(a.foot, b.foot, t),
    hand2: mixPoint(a.hand2 ?? a.hand, b.hand2 ?? b.hand, t),
    foot2: mixPoint(a.foot2 ?? a.foot, b.foot2 ?? b.foot, t),
    head: mix(a.head ?? 0, b.head ?? 0, t),
    toe: mix(a.toe ?? 0, b.toe ?? 0, t),
    toe2: mix(a.toe2 ?? a.toe ?? 0, b.toe2 ?? b.toe ?? 0, t),
    knee: mix(a.knee ?? 1, b.knee ?? 1, t),
    knee2: mix(a.knee2 ?? a.knee ?? 1, b.knee2 ?? b.knee ?? 1, t),
  }
}

/** Turns the bend of a limb towards the viewer. */
const foreshorten = ({ root, joint, end }: Limb, amount: number): Limb =>
  ({ root, joint: mixPoint(mixPoint(root, end, 0.5), joint, amount), end })

const shift = ([x, y]: Point, dx: number, dy = 0): Point => [x + dx, y + dy]
const mirror = ([x, y]: Point): Point => [200 - x, y]
const mirrorLimb = ({ root, joint, end }: Limb): Limb => ({
  root: mirror(root), joint: mirror(joint), end: mirror(end),
})

/** t counts beats, so 1.5 is halfway from the second to the third. */
function poseOnBeat(beats: Pose[], t: number, steady = false) {
  const index = Math.floor(t)
  const eased = steady ? t - index : (1 - Math.cos((t - index) * Math.PI)) / 2
  return blend(beats[index % beats.length]!, beats[(index + 1) % beats.length]!, eased)
}

export function skeletonAt(figure: Figure, t: number): Skeleton {
  const pose = figure.beats ? poseOnBeat(figure.beats, t, figure.steady) : blend(figure.from, figure.to, t)
  const neck = along(pose.hip, pose.torso, TORSO)
  const headAngle = pose.torso + pose.head
  const base = { hip: pose.hip, neck, head: along(neck, headAngle, NECK), headAngle, toe: pose.toe, farToe: pose.toe2 }
  const elbow = figure.elbow ?? -1

  if (figure.view === 'front') {
    const arm = bendLimb(shift(neck, 11, 3), pose.hand, LIMB.arm, elbow)
    const leg = bendLimb(shift(pose.hip, 6), pose.foot, LIMB.leg, 1)
    const farArm = figure.from.hand2 ? bendLimb(shift(neck, -11, 3), pose.hand2, LIMB.arm, -elbow) : mirrorLimb(arm)
    const farLeg = figure.from.foot2 ? bendLimb(shift(pose.hip, -6), pose.foot2, LIMB.leg, -1) : mirrorLimb(leg)
    return { ...base, arm, leg, farArm, farLeg }
  }
  const separateFeet = figure.from.foot2 !== undefined
  return {
    ...base,
    arm: bendLimb(neck, pose.hand, LIMB.arm, elbow),
    leg: foreshorten(bendLimb(pose.hip, pose.foot, LIMB.leg, 1), pose.knee),
    farArm: bendLimb(shift(neck, 3), figure.from.hand2 ? pose.hand2 : shift(pose.hand, 4, -1), LIMB.arm, elbow),
    farLeg: foreshorten(bendLimb(shift(pose.hip, 2), separateFeet ? pose.foot2 : shift(pose.foot, 6, -1), LIMB.leg, 1), pose.knee2),
  }
}
