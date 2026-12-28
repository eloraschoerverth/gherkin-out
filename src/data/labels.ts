import type { ActivityType, Goal, Muscle, WorkoutType } from '../types'

export const MUSCLES: Record<Muscle, string> = {
  quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves',
  back: 'Back', chest: 'Chest', shoulders: 'Shoulders',
  biceps: 'Biceps', triceps: 'Triceps', core: 'Core',
}
export const MUSCLE_KEYS = Object.keys(MUSCLES) as Muscle[]

export const ACTIVITIES: Record<ActivityType, string> = {
  running: 'Running', swimming: 'Swimming', spinning: 'Spinning', pilates: 'Pilates', other: 'Other',
}
export const ACTIVITY_KEYS = Object.keys(ACTIVITIES) as ActivityType[]

export const WORKOUTS: Record<WorkoutType, string> = { strength: 'Weights', ...ACTIVITIES }

export const GOALS: Record<Goal, string> = {
  build: 'Build muscle', strength: 'Get stronger', maintain: 'Stay fit',
}
