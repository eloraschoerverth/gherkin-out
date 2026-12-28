export interface WeekStatus {
  sessions: number
  sessionGoal: number | null
  minutes: number
  minuteGoal: number | null
}

/** One line on where the week stands. Goals that aren't set are left out. */
export function weekHeadline({ sessions, sessionGoal, minutes, minuteGoal }: WeekStatus) {
  if (sessions === 0 && minutes === 0) return 'A fresh week'
  const sessionsLeft = Math.max((sessionGoal ?? 0) - sessions, 0)
  const minutesLeft = Math.max((minuteGoal ?? 0) - minutes, 0)
  if (sessionsLeft > 0) return `${sessionsLeft} weights ${sessionsLeft === 1 ? 'session' : 'sessions'} to go`
  if (minutesLeft > 0) return `${minutesLeft} minutes to go`
  return sessionGoal || minuteGoal ? 'Week complete' : `${minutes} minutes so far`
}
