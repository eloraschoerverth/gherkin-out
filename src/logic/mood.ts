export type Mood = 'awake' | 'sleepy' | 'focused' | 'proud' | 'munch' | 'cool' | 'wink'

export interface DayStatus {
  training: boolean
  doneToday: number
  /** Minutes logged this week. */
  minutes: number
  minuteGoal: number | null
  protein: number
  proteinGoal: number | null
}

/** How the pickle feels when nothing has just happened. */
export function dayMood({ training, doneToday, minutes, minuteGoal, protein, proteinGoal }: DayStatus): Mood {
  if (training) return 'focused'
  if ((minuteGoal && minutes >= minuteGoal) || (proteinGoal && protein >= proteinGoal)) return 'cool'
  if (doneToday) return 'proud'
  if (minutes || protein) return 'awake'
  return 'sleepy'
}
