import type { Day } from '../types'
import { unzip } from './zip'

export interface HealthWorkout {
  healthId: string
  /** 'strength' or the name of an activity. */
  activity: string
  day: Day
  minutes: number
  calories: number | null
  heartRate: number | null
}

const attribute = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
const PREFIX = 'HKWorkoutActivityType'
const MINUTES: Record<string, number> = { min: 1, s: 1 / 60, sec: 1 / 60, hr: 60, h: 60 }

function activityName(type: string, indoor: boolean) {
  const name = type.replace(PREFIX, '')
  if (/StrengthTraining$/.test(name)) return 'strength'
  if (name === 'Cycling' && indoor) return 'Spinning'
  // "HighIntensityIntervalTraining" → "High intensity interval training"
  const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const statistic = (xml: string, type: string) =>
  xml.match(/<WorkoutStatistics\s[^>]*>/g)?.find(tag => attribute(tag, 'type') === `HKQuantityTypeIdentifier${type}`)

const positive = (value: number) => (Number.isFinite(value) && value > 0 ? Math.round(value) : null)

/** One <Workout> element of the export. */
export function parseWorkout(xml: string): HealthWorkout | null {
  const tag = xml.slice(0, xml.indexOf('>') + 1)
  const type = attribute(tag, 'workoutActivityType')
  const start = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) ([+-]\d\d)(\d\d)$/.exec(attribute(tag, 'startDate') ?? '')
  const minutes = positive(Number(attribute(tag, 'duration')) * (MINUTES[attribute(tag, 'durationUnit') ?? 'min'] ?? NaN))
  if (!type || !start || !minutes) return null
  const [, day, time, hours, rest] = start

  const energy = statistic(xml, 'ActiveEnergyBurned')
  const burned = energy ? Number(attribute(energy, 'sum')) : Number(attribute(tag, 'totalEnergyBurned'))
  const unit = energy ? attribute(energy, 'unit') : attribute(tag, 'totalEnergyBurnedUnit')
  const heart = statistic(xml, 'HeartRate')
  return {
    // The moment itself, so a later export from another time zone still matches.
    healthId: String(Date.parse(`${day}T${time}${hours}:${rest}`)),
    activity: activityName(type, /key="HKIndoorWorkout"\s+value="1"/.test(xml)),
    day: day!,
    minutes,
    calories: positive(unit === 'kJ' ? burned / 4.184 : burned),
    heartRate: heart ? positive(Number(attribute(heart, 'average'))) : null,
  }
}

const OPEN = '<Workout '
const CLOSE = '</Workout>'

/** Collects workouts from pieces of the file and drops everything else straight away. */
export function workoutReader() {
  const found = new Map<string, HealthWorkout>()
  let rest = ''
  return {
    found,
    add(piece: string) {
      rest += piece
      for (;;) {
        const start = rest.indexOf(OPEN)
        if (start === -1) { rest = rest.slice(-OPEN.length); return }
        const tagEnd = rest.indexOf('>', start)
        const end = tagEnd === -1 ? -1 : rest[tagEnd - 1] === '/' ? tagEnd + 1 : rest.indexOf(CLOSE, tagEnd)
        if (end === -1) { rest = rest.slice(start); return }
        const workout = parseWorkout(rest.slice(start, end))
        if (workout) found.set(workout.healthId, workout)
        rest = rest.slice(end)
      }
    },
  }
}

/** Accepts the export as the Health app shares it (zip) or the XML inside. Null when it is neither. */
export async function readHealthExport(file: File): Promise<HealthWorkout[] | null> {
  const isZip = (await file.slice(0, 2).text()) === 'PK'
  // The name inside depends on the phone's language; the clinical copy is the other XML.
  const stream = isZip
    ? await unzip(file, all => all.filter(e => /\.xml$/i.test(e.name) && !/cda/i.test(e.name)).sort((a, b) => b.size - a.size)[0])
    : file.stream()
  if (!stream) return null
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  const workouts = workoutReader()
  let head = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    const text = decoder.decode(value, { stream: true })
    if (head.length < 20_000) head += text
    workouts.add(text)
  }
  if (!head.slice(0, 40_000).includes('HealthData')) return null
  return [...workouts.found.values()].sort((a, b) => b.day.localeCompare(a.day))
}
