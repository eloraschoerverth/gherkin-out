export interface WeekStatus {
  minutes: number
  minuteGoal: number | null
}

/** One line on where the week stands. */
export function weekHeadline({ minutes, minuteGoal }: WeekStatus) {
  if (minutes === 0) return 'A fresh week'
  if (!minuteGoal) return `${minutes} minutes so far`
  return minutes < minuteGoal ? `${minuteGoal - minutes} minutes to go` : 'Week complete'
}
