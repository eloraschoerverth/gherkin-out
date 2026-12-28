export type Muscle =
  | 'quads' | 'hamstrings' | 'glutes' | 'calves'
  | 'back' | 'chest' | 'shoulders'
  | 'biceps' | 'triceps' | 'core'

/** Workouts other than weights; the user can add, change and remove them. */
export interface ActivityType {
  id: string
  name: string
  colour: string
  /** Intense: its minutes count double towards the goal. */
  vigorous: boolean
}
/** 'strength' or the id of an activity type. */
export type WorkoutType = string

export type Sex = 'female' | 'male'
export type Goal = 'build' | 'strength' | 'maintain'

/** Calendar day as YYYY-MM-DD in local time. */
export type Day = string

export interface Source {
  title: string
  url: string
}

export interface Exercise {
  id: string
  name: string
  muscle: Muscle
  secondary: Muscle[]
  equipment: string
  summary: string
  steps: string[]
  tip?: string
  figure?: string
  /** Pages the steps were checked against. */
  sources?: Source[]
  /** Timed exercises log seconds instead of reps. */
  timed?: boolean
  custom?: boolean
}

export interface SetLog {
  id: string
  weight: number | null
  reps: number | null
  done: boolean
}

export interface ExerciseLog {
  id: string
  exerciseId: string
  sets: SetLog[]
}

export interface Workout {
  id: string
  type: WorkoutType
  day: Day
  title: string
  minutes: number
  calories: number | null
  heartRate: number | null
  exercises: ExerciseLog[]
  /** Set when Apple Health has this workout too. */
  healthId?: string
  /** Kept from its type when that is deleted. */
  vigorous?: boolean
}

export interface ActiveWorkout {
  startedAt: number
  /** Set when an already saved workout is being edited. */
  editing: Workout | null
  title: string
  exercises: ExerciseLog[]
}

export interface RoutineItem {
  exerciseId: string
  sets: number
  /** Suggested reps, used until there are numbers from last time. */
  reps?: number | null
}

export interface Routine {
  id: string
  name: string
  items: RoutineItem[]
}

export type Planned =
  | { kind: 'routine'; routineId: string }
  | { kind: 'activity'; type: WorkoutType }

export interface Reel {
  id: string
  url: string
  title: string
  exerciseIds: string[]
}

export interface ProteinEntry {
  id: string
  day: Day
  grams: number
  label: string
}

export interface ProteinFood {
  id: string
  label: string
  grams: number
}

export interface WeighIn {
  day: Day
  kg: number
}

export interface Settings {
  sex: Sex | null
  heightCm: number | null
  /** Only used to suggest a protein goal. */
  goal: Goal | null
  priorityMuscles: Muscle[]
  /** Goals are null until the user sets one. */
  minuteGoal: number | null
  /** Grams a day. */
  proteinGoal: number | null
  /** Weekly sets to aim for per muscle. */
  setGoal: number | null
}

export interface AppData {
  version: 1
  settings: Settings
  workouts: Workout[]
  active: ActiveWorkout | null
  activityTypes: ActivityType[]
  customExercises: Exercise[]
  favourites: string[]
  routines: Routine[]
  /** Monday first, seven entries. */
  week: Planned[][]
  reels: Reel[]
  protein: ProteinEntry[]
  foods: ProteinFood[]
  weighIns: WeighIn[]
  /** Health workouts the user deleted, so they don't come back. */
  removedHealth: string[]
}
