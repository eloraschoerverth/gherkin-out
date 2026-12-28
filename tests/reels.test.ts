import { describe, expect, it } from 'vitest'
import { EXERCISES, FAVOURITES } from '../src/data/exercises'
import { figures } from '../src/figure/figures'
import { readReelAnswer, reelRequest } from '../src/logic/reelImport'
import { weekHeadline } from '../src/logic/week'

const read = (text: string) => readReelAnswer(text, EXERCISES)

describe('library', () => {
  it('has unique ids, real figures and real favourites', () => {
    const ids = EXERCISES.map(e => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(EXERCISES.filter(e => !(e.figure! in figures))).toEqual([])
    expect(FAVOURITES.filter(id => !ids.includes(id))).toEqual([])
    expect(FAVOURITES).toHaveLength(30)
  })
})

describe('reel answers', () => {
  it('matches known exercises by id or name and keeps new ones', () => {
    const result = read('Here you go:\n```json\n' + JSON.stringify({ title: 'Glutes', exercises: [
      { name: 'KB goblet', id: 'goblet-squat', sets: 4, reps: 12 },
      { name: 'Clamshells', id: null, sets: null, reps: null },
      { name: 'Frog pump', id: 'made-up', muscle: 'glutes', secondary: ['nonsense', 'hamstrings'], sets: 99, reps: 20, steps: ['Lie down'] },
      { name: 'Goblet squat' },
    ] }) + '\n```')!
    expect(result.exercises.map(e => e.exerciseId)).toEqual(['goblet-squat', 'clamshell', null])
    expect(result.exercises[0]).toMatchObject({ name: 'Goblet squat', sets: 4, reps: 12 })
    expect(result.exercises[1]).toMatchObject({ sets: 3, reps: null })
    expect(result.exercises[2]).toMatchObject({ muscle: 'glutes', secondary: ['hamstrings'], sets: 10 })
  })
  it('survives curly quotes and rejects junk', () => {
    expect(read('{“exercises”:[{“name”:“Plank”,“reps”:30}]}')?.exercises[0]).toMatchObject({ exerciseId: 'plank', timed: true, reps: 30 })
    for (const junk of ['', 'Sorry, nothing attached', '{"exercises":[]}', '{"exercises":[{"name":3}]}', '[1]']) expect(read(junk)).toBeNull()
  })
  it('lists the library in the request', () => {
    expect(reelRequest('', EXERCISES)).toContain('bulgarian-squat')
  })
})

it('says what is left in the week', () => {
  const goal = { sessionGoal: 2, minuteGoal: 150 }
  expect(weekHeadline({ ...goal, sessions: 0, minutes: 0 })).toBe('A fresh week')
  expect(weekHeadline({ ...goal, sessions: 1, minutes: 200 })).toBe('1 weights session to go')
  expect(weekHeadline({ ...goal, sessions: 2, minutes: 100 })).toBe('50 minutes to go')
  expect(weekHeadline({ ...goal, sessions: 3, minutes: 150 })).toBe('Week complete')
  const none = { sessionGoal: null, minuteGoal: null }
  expect(weekHeadline({ ...none, sessions: 1, minutes: 45 })).toBe('45 minutes so far')
})
