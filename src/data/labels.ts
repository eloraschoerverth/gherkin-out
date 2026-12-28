import type { ActivityType, Goal, Muscle } from '../types'

export const MUSCLES: Record<Muscle, string> = {
  quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves',
  back: 'Back', chest: 'Chest', shoulders: 'Shoulders',
  biceps: 'Biceps', triceps: 'Triceps', core: 'Core',
}
export const MUSCLE_KEYS = Object.keys(MUSCLES) as Muscle[]

export const COLOURS = [
  { name: 'Amber', value: '#eba636' }, { name: 'Blue', value: '#4a9fdc' }, { name: 'Red', value: '#b03a24' },
  { name: 'Purple', value: '#54409a' }, { name: 'Teal', value: '#2b9c8f' }, { name: 'Coral', value: '#ee8a6a' },
  { name: 'Navy', value: '#274b78' }, { name: 'Grey', value: '#7d8478' },
] as const
export const STRENGTH = { name: 'Weights', colour: '#5c9632', vigorous: false }

/** To start with; from then on the list belongs to the user. */
export const STARTER_ACTIVITIES: ActivityType[] = [
  { id: 'running', name: 'Running', colour: '#eba636', vigorous: true },
  { id: 'swimming', name: 'Swimming', colour: '#4a9fdc', vigorous: true },
  { id: 'spinning', name: 'Spinning', colour: '#b03a24', vigorous: true },
  { id: 'pilates', name: 'Pilates', colour: '#54409a', vigorous: false },
  { id: 'yoga', name: 'Yoga', colour: '#2b9c8f', vigorous: false },
]

export const GOALS: Record<Goal, string> = {
  build: 'Build muscle', strength: 'Get stronger', maintain: 'Stay fit',
}
