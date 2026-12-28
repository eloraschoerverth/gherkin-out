import { computed, reactive, ref, watch } from 'vue'
import { EXERCISES, FAVOURITES } from './data/exercises'
import { MUSCLE_KEYS } from './data/labels'
import { addDays, toDay, weekDays } from './logic/dates'
import { newId } from './logic/id'
import { proteinGoal } from './logic/protein'
import { GROWTH_SETS, IDEAL_SETS, minutesOn, performances, PRIORITY_SETS, weeklySets } from './logic/training'
import type { ActiveWorkout, AppData, Day, Exercise, ExerciseLog, Routine, SetLog, Workout } from './types'

const STORAGE_KEY = 'workout-tracker'

const emptyData = (): AppData => ({
  version: 1,
  settings: { sex: null, heightCm: null, goal: 'build', priorityMuscles: [], weeklyMinutes: 150, weeklySessions: 2 },
  workouts: [],
  active: null,
  customExercises: [],
  favourites: [...FAVOURITES],
  routines: [
    routine('full-body-a', 'Full body A', ['leg-press', 'romanian-deadlift', 'lat-pulldown', 'chest-press', 'lateral-raise', 'dead-bug']),
    routine('full-body-b', 'Full body B', ['bulgarian-squat', 'leg-curl', 'seated-row', 'arnold-press', 'biceps-curl', 'overhead-triceps']),
  ],
  week: Array.from({ length: 7 }, () => []),
  reels: [],
  protein: [],
  foods: [
    { id: 'eggs', label: '2 eggs', grams: 13 },
    { id: 'skyr', label: 'Skyr, 200 g', grams: 22 },
    { id: 'shake', label: 'Protein shake', grams: 25 },
  ],
  weighIns: [],
})

function routine(id: string, name: string, exerciseIds: string[]): Routine {
  return { id, name, items: exerciseIds.map(exerciseId => ({ exerciseId, sets: 3 })) }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const LISTS = ['workouts', 'customExercises', 'routines', 'week', 'reels', 'protein', 'foods', 'weighIns'] as const

/** Returns null when the text is not a backup of this app. */
export function parseData(text: string): AppData | null {
  try {
    const value: unknown = JSON.parse(text)
    if (!isObject(value) || value.version !== 1 || !isObject(value.settings)) return null
    if (LISTS.some(key => !Array.isArray(value[key]))) return null
    const base = emptyData()
    return { ...base, ...value, settings: { ...base.settings, ...value.settings } } as AppData
  } catch {
    return null
  }
}

function load(): AppData {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) return emptyData()
  const parsed = parseData(saved)
  // Never silently overwrite something we can't read.
  if (!parsed) localStorage.setItem(`${STORAGE_KEY}-unreadable`, saved)
  return parsed ?? emptyData()
}

export const data = reactive<AppData>(load())
export const saveFailed = ref(false)

watch(data, value => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    saveFailed.value = false
  } catch {
    saveFailed.value = true
  }
}, { deep: true })

export const today = ref<Day>(toDay(new Date()))
document.addEventListener('visibilitychange', () => { today.value = toDay(new Date()) })

/* Exercises */

export const allExercises = computed<Exercise[]>(() =>
  [...EXERCISES, ...data.customExercises].sort((a, b) => a.name.localeCompare(b.name)))
const exercisesById = computed(() => new Map(allExercises.value.map(e => [e.id, e])))
export const findExercise = (id: string) => exercisesById.value.get(id)
export const exerciseName = (id: string) => findExercise(id)?.name ?? 'Deleted exercise'

export const isFavourite = (id: string) => data.favourites.includes(id)
export function toggleFavourite(id: string) {
  data.favourites = isFavourite(id) ? data.favourites.filter(other => other !== id) : [...data.favourites, id]
}

/* Workouts */

export const thisWeek = computed(() => weekDays(today.value))
export const workoutsOn = (day: Day) => data.workouts.filter(w => w.day === day)

export function muscleStatus(days: Day[]) {
  const volume = weeklySets(data.workouts, days, findExercise)
  return MUSCLE_KEYS.map(key => {
    const target = data.settings.priorityMuscles.includes(key) ? PRIORITY_SETS : IDEAL_SETS
    const sets = volume[key]
    return { key, sets, target, enough: sets >= GROWTH_SETS, fill: Math.min(sets / target, 1) * 100, mark: (GROWTH_SETS / target) * 100 }
  })
}

export const weekStatus = computed(() => ({
  sessions: data.workouts.filter(w => w.type === 'strength' && thisWeek.value.includes(w.day)).length,
  sessionGoal: data.settings.weeklySessions,
  minutes: thisWeek.value.reduce((sum, day) => sum + minutesOn(data.workouts, day), 0),
  minuteGoal: data.settings.weeklyMinutes,
}))

export function lastSets(exerciseId: string, exceptWorkout?: string): SetLog[] {
  const last = data.workouts
    .filter(w => w.id !== exceptWorkout && w.exercises.some(e => e.exerciseId === exerciseId && e.sets.some(s => s.done)))
    .sort((a, b) => b.day.localeCompare(a.day))[0]
  return last?.exercises.find(e => e.exerciseId === exerciseId)?.sets.filter(s => s.done) ?? []
}

export const history = (exerciseId: string) => performances(data.workouts, exerciseId)

/** Prefills sets with the numbers from last time. */
export function newLog(exerciseId: string, setCount = 3, reps: number | null = null): ExerciseLog {
  const previous = lastSets(exerciseId)
  const sets = Array.from({ length: setCount }, (_, i): SetLog => {
    const source = previous[i] ?? previous.at(-1)
    return { id: newId(), weight: source?.weight ?? null, reps: source?.reps ?? reps, done: false }
  })
  return { id: newId(), exerciseId, sets }
}

export function startWorkout(source?: Routine) {
  data.active = {
    startedAt: Date.now(),
    editing: null,
    title: source?.name ?? 'Weights',
    exercises: source?.items.map(item => newLog(item.exerciseId, item.sets, item.reps)) ?? [],
  }
}

export function editWorkout(workout: Workout) {
  data.active = {
    startedAt: Date.now(),
    editing: { ...workout },
    title: workout.title,
    exercises: JSON.parse(JSON.stringify(workout.exercises)) as ExerciseLog[],
  }
}

export const doneExercises = (active: ActiveWorkout): ExerciseLog[] =>
  active.exercises
    .map(log => ({ ...log, sets: log.sets.filter(s => s.done) }))
    .filter(log => log.sets.length > 0)

export function saveWorkout(workout: Workout) {
  const index = data.workouts.findIndex(w => w.id === workout.id)
  if (index === -1) data.workouts.push(workout)
  else data.workouts[index] = workout
}

export function removeWorkout(id: string) {
  data.workouts = data.workouts.filter(w => w.id !== id)
}

/* Plan */

export function removeRoutine(id: string) {
  data.routines = data.routines.filter(r => r.id !== id)
  data.week = data.week.map(day => day.filter(p => p.kind !== 'routine' || p.routineId !== id))
}

/* Protein and weight */

export const latestWeight = computed(() =>
  [...data.weighIns].sort((a, b) => a.day.localeCompare(b.day)).at(-1)?.kg ?? null)

export const dailyProtein = computed(() => {
  const { sex, heightCm, goal } = data.settings
  if (!sex || !heightCm || !latestWeight.value) return null
  return proteinGoal(sex, heightCm, latestWeight.value, goal)
})

export const proteinOn = (day: Day) =>
  data.protein.filter(p => p.day === day).reduce((sum, p) => sum + p.grams, 0)

export const proteinDays = computed(() => Array.from({ length: 7 }, (_, i) => addDays(today.value, i - 6)))

export function addProtein(grams: number, label: string) {
  data.protein.push({ id: newId(), day: today.value, grams, label })
}

export function logWeight(kg: number) {
  data.weighIns = [...data.weighIns.filter(w => w.day !== today.value), { day: today.value, kg }]
}

/* Backup */

export const exportData = () => JSON.stringify(data, null, 2)

export function replaceData(next: AppData) {
  Object.assign(data, next)
}
