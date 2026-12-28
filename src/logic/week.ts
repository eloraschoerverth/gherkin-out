export interface WeekStatus {
  sessions: number
  sessionGoal: number
  minutes: number
  minuteGoal: number
}

/** One sentence on what is left this week. */
export function weekHeadline({ sessions, sessionGoal, minutes, minuteGoal }: WeekStatus) {
  const sessionsLeft = Math.max(sessionGoal - sessions, 0)
  const minutesLeft = Math.max(minuteGoal - minutes, 0)
  if (sessions === 0 && minutes === 0) return 'A fresh week'
  if (sessionsLeft > 0) return `${sessionsLeft} weights ${sessionsLeft === 1 ? 'session' : 'sessions'} to go`
  if (minutesLeft > 0) return `${minutesLeft} minutes to go`
  return 'Week complete'
}
