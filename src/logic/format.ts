import type { SetLog } from '../types'
import { formatNumber } from './numbers'

export function formatSet(set: SetLog, timed = false) {
  const reps = timed ? `${set.reps ?? 0} s` : `${set.reps ?? 0}`
  if (!set.weight) return timed ? reps : `${reps} reps`
  return `${formatNumber(set.weight)} kg × ${reps}`
}
