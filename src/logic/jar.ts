/** The weekly goal stretched over the month, to the nearest 5 minutes. */
export const monthGoal = (weekGoal: number, daysInMonth: number) => Math.round((weekGoal * daysInMonth) / 7 / 5) * 5

export type JarFace = 'sad' | 'meh' | 'content' | 'happy' | 'party'

/** From a shriveled pickle in an empty jar to one swimming in a full jar. */
export function jarFace(fill: number): JarFace {
  if (fill >= 1) return 'party'
  if (fill >= 0.7) return 'happy'
  if (fill >= 0.4) return 'content'
  return fill >= 0.15 ? 'meh' : 'sad'
}

export const JAR_LINES: Record<JarFace, string> = {
  sad: 'So thirsty…',
  meh: 'Ah, a little better',
  content: 'Now we’re talking',
  happy: 'Feeling plump!',
  party: 'Gherki’s best month ever!',
}
