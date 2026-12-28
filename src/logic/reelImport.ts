import { MUSCLE_KEYS } from '../data/labels'
import type { Exercise, Muscle } from '../types'

export interface ImportedExercise {
  /** Id in the library, or null for one that gets added. */
  exerciseId: string | null
  name: string
  muscle: Muscle
  secondary: Muscle[]
  steps: string[]
  timed: boolean
  sets: number
  reps: number | null
}

export interface ImportedRoutine {
  title: string
  exercises: ImportedExercise[]
}

export const reelRequest = (url: string, library: Exercise[]) => `I'll attach screenshots and/or the caption of a workout reel${url ? ` (${url})` : ''}. Turn it into a routine for my workout app.

Only list exercises you can actually see or read. Don't guess ones that aren't there. If nothing is attached, ask me for it.

Answer with only one JSON code block in this shape:
{"title": "short name", "exercises": [{"name": "Goblet squat", "id": "goblet-squat", "muscle": "quads", "secondary": ["glutes"], "sets": 3, "reps": 10, "timed": false, "steps": ["short instruction", "short instruction"]}]}

- "id": the matching id from my list below, or null if none is really the same exercise
- "muscle" and "secondary": only ${MUSCLE_KEYS.join(', ')}
- "sets" and "reps": from the reel, or null if not shown. For timed exercises set "timed" to true and put seconds in "reps"
- "steps": 2 or 3 short steps, only needed when "id" is null

My exercises: ${library.map(e => `${e.id} (${e.name})`).join(', ')}`

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const isMuscle = (value: unknown): value is Muscle => MUSCLE_KEYS.includes(value as Muscle)
const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, '')
const wholeNumber = (value: unknown, max: number) =>
  typeof value === 'number' && value >= 1 ? Math.min(Math.round(value), max) : null

/** Reads the pasted answer. Returns null when there is no usable routine in it. */
export function readReelAnswer(text: string, library: Exercise[]): ImportedRoutine | null {
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1).replace(/[“”]/g, '"')
  let value: unknown
  try { value = JSON.parse(json) } catch { return null }
  if (!isObject(value) || !Array.isArray(value.exercises)) return null

  const seen = new Set<string>()
  const exercises = value.exercises.flatMap((item: unknown): ImportedExercise[] => {
    if (!isObject(item) || typeof item.name !== 'string' || !item.name.trim()) return []
    const name = item.name.trim().slice(0, 60)
    const known = library.find(e => e.id === item.id) ?? library.find(e => plain(e.name) === plain(name))
    const key = known?.id ?? plain(name)
    if (seen.has(key)) return []
    seen.add(key)
    const muscle = known?.muscle ?? (isMuscle(item.muscle) ? item.muscle : 'core')
    return [{
      exerciseId: known?.id ?? null,
      name: known?.name ?? name,
      muscle,
      secondary: Array.isArray(item.secondary) ? item.secondary.filter(isMuscle).filter(m => m !== muscle) : [],
      steps: Array.isArray(item.steps) ? item.steps.filter((s): s is string => typeof s === 'string').slice(0, 5) : [],
      timed: known?.timed ?? item.timed === true,
      sets: wholeNumber(item.sets, 10) ?? 3,
      reps: wholeNumber(item.reps, 600),
    }]
  })
  if (!exercises.length) return null
  return { title: typeof value.title === 'string' ? value.title.trim().slice(0, 60) : '', exercises }
}
