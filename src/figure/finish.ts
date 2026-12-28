import type { ActivityKind } from '../logic/activity'
import { dance } from './dance'
import { figures } from './figures'
import type { Figure, Point, Pose } from './rig'

const circle = ([x, y]: Point, radius: number, degrees: number): Point => {
  const angle = (degrees * Math.PI) / 180
  return [x + Math.sin(angle) * radius, y - Math.cos(angle) * radius]
}
const TURN = Array.from({ length: 8 }, (_, i) => i * 45)
const loop = (figure: Omit<Figure, 'from' | 'to'> & { beats: Pose[] }): Figure => ({ ...figure, from: figure.beats[0]!, to: figure.beats[1]! })

const CRANK: Point = [100, 126]
const spinning = loop({
  view: 'side', steady: true, beatMs: 105, face: 'joy', facesViewer: true, sweat: true,
  props: [{ kind: 'bike', crank: CRANK }],
  beats: [...TURN, ...TURN].map((angle, i) => ({
    hip: [84, 88], torso: 20, head: -14 + Math.sin((i / 16) * Math.PI * 2) * 5,
    foot: circle(CRANK, 10, angle), foot2: circle(CRANK, 10, angle + 180),
    // Two waves for every four turns of the pedals.
    hand: [126 + Math.sin((i / 8) * Math.PI * 2) * 7, 32], hand2: [130, 76],
  })),
})

const panting = (breath: number): Pose => ({ hip: [80, 104 - breath], torso: 58 - breath * 2, head: -34, hand: [103, 118], foot: [90, 145], hand2: [106, 117] })
const cheer = (bounce: number): Pose => ({ hip: [90, 95 - bounce], torso: 2, head: -4, hand: [112, 26 - bounce], foot: [90, 145], hand2: [78, 28 - bounce] })
const running = loop({
  view: 'side', beatMs: 380, face: 'joy', facesViewer: true, sweat: true,
  beats: [panting(0), panting(3), panting(0), panting(3), panting(0), panting(3), cheer(0), cheer(4), cheer(0)],
})

const swimming = loop({
  view: 'side', steady: true, beatMs: 210, face: 'joy', facesViewer: true, goggles: true, armsBehind: true,
  props: [{ kind: 'water', y: 100 }],
  beats: TURN.map((angle, i) => ({
    hip: [84, 106], torso: 72, head: -46,
    hand: circle([118, 95], 36, angle), hand2: circle([118, 95], 36, angle + 180),
    foot: [36, i % 2 ? 102 : 114], foot2: [36, i % 2 ? 114 : 102], toe: 60,
  })),
})

const dog: Pose = { hip: [92, 96], torso: 122, head: 6, hand: [146, 144], foot: [72, 144] }
const fold: Pose = { hip: [84, 97], torso: 112, head: 12, hand: [112, 138], foot: [78, 145] }
const reach: Pose = { hip: [82, 94], torso: 0, hand: [90, 22], foot: [78, 145] }
const heart: Pose = { hip: [82, 94], torso: 0, hand: [101, 66], foot: [78, 145] }
const yoga = loop({
  view: 'side', beatMs: 850, face: 'calm', facesViewer: true, armsBehind: 'upside-down', props: [{ kind: 'mat' }],
  beats: [dog, { ...dog, hip: [91, 100] }, dog, fold, reach, heart, { ...heart, torso: 2 }, heart, reach, fold],
})

const seated: Pose = { hip: [70, 135], torso: 6, head: -4, hand: [106, 106], foot: [121, 142], toe: -78 }
const pulled: Pose = { ...seated, torso: -8, head: 2, hand: [82, 108] }
const rolledBack: Pose = { ...seated, torso: -34, head: 22, hand: [80, 112] }
const pilates = loop({
  view: 'side', beatMs: 650, face: 'joy', facesViewer: true, props: [{ kind: 'mat' }, { kind: 'band' }],
  beats: [seated, pulled, seated, pulled, rolledBack, rolledBack, pulled],
})

/** The bar stays over the chest so the face shows. */
const weights: Figure = {
  ...figures.benchPress, face: 'joy', facesViewer: true, sweat: true,
  from: { ...figures.benchPress.from, hand: [94, 94] }, to: { ...figures.benchPress.to, hand: [92, 75] },
}

/** What the pickle does when a workout is saved. */
export const FINISHES: Record<ActivityKind, { figure: Figure; line: string }> = {
  spinning: { figure: spinning, line: 'What a ride!' },
  running: { figure: running, line: 'Phew… so worth it!' },
  swimming: { figure: swimming, line: 'Went swimmingly!' },
  yoga: { figure: yoga, line: 'Ahh… so relaxed' },
  pilates: { figure: pilates, line: 'Core of steel!' },
  weights: { figure: weights, line: 'Strong like Gherki!' },
  other: { figure: dance, line: 'Good one!' },
}
