import type { Day, Exercise, Muscle, SetLog, Workout } from '../types'

export const GROWTH_SETS = 5
export const DEFAULT_SET_GOAL = 10
export const PRIORITY_FACTOR = 1.5
const SECONDARY_SHARE = 0.5

export type Volume = Record<Muscle, number>

export function weeklySets(
  workouts: Workout[],
  days: Day[],
  findExercise: (id: string) => Exercise | undefined,
): Volume {
  const volume: Volume = {
    quads: 0, hamstrings: 0, glutes: 0, calves: 0, back: 0,
    chest: 0, shoulders: 0, biceps: 0, triceps: 0, core: 0,
  }
  for (const workout of workouts) {
    if (!days.includes(workout.day)) continue
    for (const log of workout.exercises) {
      const exercise = findExercise(log.exerciseId)
      if (!exercise) continue
      const sets = log.sets.filter(s => s.done).length
      volume[exercise.muscle] += sets
      for (const muscle of exercise.secondary) volume[muscle] += sets * SECONDARY_SHARE
    }
  }
  return volume
}

/** Epley estimate; reps are capped because it drifts on long sets. */
export const estimatedMax = (weight: number, reps: number) =>
  reps <= 1 ? weight : weight * (1 + Math.min(reps, 15) / 30)

export interface Performance {
  day: Day
  best: SetLog
  score: number
}

const isLogged = (set: SetLog) => set.done && (set.reps ?? 0) > 0

/** Best set per workout, oldest first. Without weight, reps (or seconds) are the score. */
export function performances(workouts: Workout[], exerciseId: string): Performance[] {
  const sessions = workouts
    .map(w => ({
      day: w.day,
      sets: w.exercises.filter(e => e.exerciseId === exerciseId).flatMap(e => e.sets).filter(isLogged),
    }))
    .filter(s => s.sets.length > 0)
    .sort((a, b) => a.day.localeCompare(b.day))

  const weighted = sessions.some(s => s.sets.some(set => (set.weight ?? 0) > 0))
  const score = (set: SetLog) =>
    weighted ? estimatedMax(set.weight ?? 0, set.reps ?? 0) : (set.reps ?? 0)

  return sessions.map(({ day, sets }) => {
    const best = sets.reduce((top, set) => (score(set) > score(top) ? set : top))
    return { day, best, score: score(best) }
  })
}

/** Change of the latest session against the first within the last eight, in percent. */
export function trend(history: Performance[]): number | null {
  const recent = history.slice(-8)
  const first = recent[0]
  const last = recent.at(-1)
  if (!first || !last || recent.length < 2 || first.score === 0) return null
  return Math.round((last.score / first.score - 1) * 100)
}

export const minutesOn = (workouts: Workout[], day: Day) =>
  workouts.filter(w => w.day === day).reduce((sum, w) => sum + w.minutes, 0)
