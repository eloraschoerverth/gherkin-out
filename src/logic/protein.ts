import type { Goal, Sex } from '../types'

/** Grams per kg of estimated lean mass. */
const GRAMS_PER_LEAN_KG: Record<Goal, number> = { build: 2.4, strength: 2.2, maintain: 1.8 }

const MIN_PER_KG = 1.2
const MAX_PER_KG = 2.2

/** Boer (1984) estimate of lean body mass. */
export function leanMass(sex: Sex, heightCm: number, kg: number) {
  return sex === 'female'
    ? 0.252 * kg + 0.473 * heightCm - 48.3
    : 0.407 * kg + 0.267 * heightCm - 19.2
}

/** A suggestion only: the goal itself is whatever the user sets. */
export function suggestProtein(sex: Sex, heightCm: number, kg: number, goal: Goal) {
  const grams = leanMass(sex, heightCm, kg) * GRAMS_PER_LEAN_KG[goal]
  const bounded = Math.min(Math.max(grams, kg * MIN_PER_KG), kg * MAX_PER_KG)
  return Math.round(bounded / 5) * 5
}
