import { computed, reactive, ref, watch } from 'vue'
import { EXERCISES, FAVOURITES } from './data/exercises'
import { COLOURS, MUSCLE_KEYS, STARTER_ACTIVITIES, STRENGTH } from './data/labels'
import { usuallyVigorous, VIGOROUS_FACTOR } from './logic/activity'
import { toDay, weekDays } from './logic/dates'
import type { HealthWorkout } from './logic/health'
import { newId } from './logic/id'
import { formatNumber } from './logic/numbers'
import { dayMood, type Mood } from './logic/mood'
import { suggestProtein } from './logic/protein'
import { performances, PRIORITY_FACTOR, weeklySets } from './logic/training'
import type { ActiveWorkout, ActivityType, AppData, Day, Exercise, ExerciseLog, Routine, SetLog, Workout } from './types'

const STORAGE_KEY = 'workout-tracker'

const emptyData = (): AppData => ({
  version: 1,
  settings: { sex: null, heightCm: null, goal: null, priorityMuscles: [], minuteGoal: null, proteinGoal: null, setGoal: null },
  workouts: [],
  active: null,
  activityTypes: STARTER_ACTIVITIES.map(type => ({ ...type })),
  customExercises: [],
  favourites: [...FAVOURITES],
  routines: [
    routine('full-body-a', 'Full body A', ['leg-press', 'romanian-deadlift', 'lat-pulldown', 'chest-press', 'lateral-raise', 'dead-bug']),
    routine('full-body-b', 'Full body B', ['bulgarian-squat', 'leg-curl', 'seated-row', 'arnold-press', 'biceps-curl', 'overhead-triceps']),
  ],
  week: Array.from({ length: 7 }, () => []),
  reels: [],
  protein: [],
  foods: [],
  weighIns: [],
  removedHealth: [],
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
    if ([value.activityTypes, value.removedHealth].some(list => list !== undefined && !Array.isArray(list))) return null
    const base = emptyData()
    const saved = { ...base, ...value, settings: { ...base.settings, ...value.settings } } as AppData
    // Types from before intensity existed.
    for (const type of saved.activityTypes) type.vigorous ??= usuallyVigorous(type.name)
    return adoptLibrary(saved)
  } catch {
    return null
  }
}

/** Own exercises that have since joined the library switch to that version and keep their history. */
function adoptLibrary(saved: AppData): AppData {
  const ids = new Map(saved.customExercises.flatMap(own => {
    const match = EXERCISES.find(e => e.name.toLowerCase() === own.name.trim().toLowerCase())
    return match ? [[own.id, match.id]] : []
  }))
  if (!ids.size) return saved
  const swap = (id: string) => ids.get(id) ?? id
  const unique = (list: string[]) => [...new Set(list.map(swap))]
  for (const log of [...saved.workouts, ...(saved.active ? [saved.active] : [])].flatMap(w => w.exercises)) log.exerciseId = swap(log.exerciseId)
  for (const item of saved.routines.flatMap(r => r.items)) item.exerciseId = swap(item.exerciseId)
  for (const reel of saved.reels) reel.exerciseIds = unique(reel.exerciseIds)
  saved.favourites = unique(saved.favourites)
  saved.customExercises = saved.customExercises.filter(e => !ids.has(e.id))
  return saved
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
/** Minutes towards the goal, where intense ones count double. */
export const activeMinutes = (workout: Workout) => workout.minutes * (describeType(workout.type, workout).vigorous ? VIGOROUS_FACTOR : 1)
export const activeMinutesOn = (day: Day) => workoutsOn(day).reduce((sum, w) => sum + activeMinutes(w), 0)
export const workoutsOn = (day: Day) => data.workouts.filter(w => w.day === day)

export function muscleStatus(days: Day[]) {
  const volume = weeklySets(data.workouts, days, findExercise)
  const { setGoal, priorityMuscles } = data.settings
  const most = Math.max(...MUSCLE_KEYS.map(key => volume[key]), 1)
  return MUSCLE_KEYS.map(key => {
    const sets = volume[key]
    const target = setGoal && (priorityMuscles.includes(key) ? Math.round(setGoal * PRIORITY_FACTOR) : setGoal)
    // Without a goal the bars compare the muscles with each other.
    return { key, sets, target, reached: target ? sets >= target : sets > 0, fill: Math.min(sets / (target || most), 1) * 100 }
  })
}

export const weekStatus = computed(() => ({
  minutes: thisWeek.value.reduce((sum, day) => sum + activeMinutesOn(day), 0),
  minuteGoal: data.settings.minuteGoal,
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
  if (index === -1) {
    data.workouts.push(workout)
    celebrating.value = workout
  }
  else data.workouts[index] = { healthId: data.workouts[index]!.healthId, ...workout }
}

/** The workout that was just finished, while the pickle dances. */
export const celebrating = ref<Workout | null>(null)

export function removeWorkout(id: string) {
  const healthId = data.workouts.find(w => w.id === id)?.healthId
  if (healthId) data.removedHealth.push(healthId)
  data.workouts = data.workouts.filter(w => w.id !== id)
}

/* Workout types */

export function describeType(id: string, workout?: Workout): Omit<ActivityType, 'id'> {
  if (id === 'strength') return STRENGTH
  const known = data.activityTypes.find(t => t.id === id)
  // Deleted types keep the name they were logged under.
  const logged = workout ?? data.workouts.find(w => w.type === id)
  return known ?? { name: logged?.title ?? 'Other', colour: '#7d8478', vigorous: logged?.vigorous ?? false }
}

export function minutesByType(days: Day[]) {
  const sums = new Map<string, number>()
  for (const w of data.workouts) if (days.includes(w.day)) sums.set(w.type, (sums.get(w.type) ?? 0) + w.minutes)
  return [...sums].map(([type, minutes]) => {
    const about = describeType(type)
    return { type, minutes, ...about, active: minutes * (about.vigorous ? VIGOROUS_FACTOR : 1) }
  }).sort((a, b) => b.active - a.active)
}

export function saveActivityType({ id = newId(), name, colour, vigorous }: Omit<ActivityType, 'id'> & { id?: string }) {
  const known = data.activityTypes.find(t => t.id === id)
  if (known) {
    Object.assign(known, { name, colour, vigorous })
    for (const workout of data.workouts) if (workout.type === id) workout.title = name
  }
  else data.activityTypes.push({ id, name, colour, vigorous })
  return id
}

export function removeActivityType(id: string) {
  const { vigorous } = describeType(id)
  for (const workout of data.workouts) if (workout.type === id) workout.vigorous = vigorous
  data.activityTypes = data.activityTypes.filter(t => t.id !== id)
  data.week = data.week.map(day => day.filter(p => p.kind !== 'activity' || p.type !== id))
}

/* Apple Health */

const typeFor = (activity: string) => (activity === 'strength' ? 'strength' : data.activityTypes.find(t => t.name.toLowerCase() === activity.toLowerCase())?.id
  ?? data.activityTypes.find(t => t.id === activity.toLowerCase())?.id)

/** Splits into new ones and ones the user already logged by hand on that day. */
export function matchHealth(workouts: HealthWorkout[]) {
  const seen = new Set([...data.workouts.map(w => w.healthId), ...data.removedHealth])
  const taken = new Set<string>()
  const fresh: HealthWorkout[] = []
  const known: { id: string; health: HealthWorkout }[] = []
  for (const health of workouts) {
    if (seen.has(health.healthId)) continue
    const type = typeFor(health.activity)
    const own = type && data.workouts
      .filter(w => !w.healthId && w.type === type && w.day === health.day && !taken.has(w.id))
      .sort((a, b) => Math.abs(a.minutes - health.minutes) - Math.abs(b.minutes - health.minutes))[0]
    if (!own) { fresh.push(health); continue }
    taken.add(own.id)
    known.push({ id: own.id, health })
  }
  return { fresh, known }
}

export function addFromHealth(fresh: HealthWorkout[], known: { id: string; health: HealthWorkout }[]) {
  for (const { id, health } of known) {
    const own = data.workouts.find(w => w.id === id)
    if (!own) continue
    own.healthId = health.healthId
    own.calories ??= health.calories
    own.heartRate ??= health.heartRate
  }
  for (const { activity, ...rest } of fresh) {
    const colour = COLOURS.find(c => !data.activityTypes.some(t => t.colour === c.value))?.value ?? '#7d8478'
    const type = typeFor(activity) ?? saveActivityType({ name: activity, colour, vigorous: usuallyVigorous(activity) })
    data.workouts.push({ ...rest, id: newId(), type, title: describeType(type).name, exercises: [] })
  }
  react('wink', fresh.length ? `${fresh.length} from Health!` : 'All filled in!')
}

/* Plan */

export function removeRoutine(id: string) {
  data.routines = data.routines.filter(r => r.id !== id)
  data.week = data.week.map(day => day.filter(p => p.kind !== 'routine' || p.routineId !== id))
}

/* Protein and weight */

export const latestWeight = computed(() =>
  [...data.weighIns].sort((a, b) => a.day.localeCompare(b.day)).at(-1)?.kg ?? null)

export const dailyProtein = computed(() => data.settings.proteinGoal)

/** Null until sex, height and weight are known. */
export const suggestedProtein = computed(() => {
  const { sex, heightCm, goal } = data.settings
  if (!sex || !heightCm || !goal || !latestWeight.value) return null
  return suggestProtein(sex, heightCm, latestWeight.value, goal)
})

export const proteinOn = (day: Day) =>
  data.protein.filter(p => p.day === day).reduce((sum, p) => sum + p.grams, 0)

export function addProtein(grams: number, label: string) {
  const before = proteinOn(today.value)
  data.protein.push({ id: newId(), day: today.value, grams, label })
  const goal = dailyProtein.value
  if (goal && before < goal && before + grams >= goal) react('cool', 'Protein goal reached!')
  else react('munch', `Yum, +${formatNumber(grams)} g`)
}

export function logWeight(kg: number) {
  data.weighIns = [...data.weighIns.filter(w => w.day !== today.value), { day: today.value, kg }]
  react('wink', 'Noted!')
}

/* The pickle */

/** What it does right after something was added. */
export const reaction = ref<{ id: string; mood: Mood; text: string } | null>(null)
/** While the big pickle is on screen it does the talking; otherwise a small one pops up. */
export const heroVisible = ref(false)
export function react(mood: Mood, text: string) {
  reaction.value = { id: newId(), mood, text }
}

export const mood = computed<Mood>(() => reaction.value?.mood ?? dayMood({
  training: data.active !== null,
  doneToday: workoutsOn(today.value).length,
  ...weekStatus.value,
  protein: proteinOn(today.value),
  proteinGoal: dailyProtein.value,
}))

export const progressView = ref<'month' | 'week'>('month')

/* Backup */

export const exportData = () => JSON.stringify(data, null, 2)

export function replaceData(next: AppData) {
  Object.assign(data, next)
}
