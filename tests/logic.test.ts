import { describe, expect, it } from 'vitest'
import { activityKind, usuallyVigorous } from '../src/logic/activity'
import { parseWorkout, workoutReader } from '../src/logic/health'
import { jarFace, monthGoal } from '../src/logic/jar'
import { addDays, addMonths, monthDays, startOfWeek, weekDays, weekdayIndex } from '../src/logic/dates'
import { parseNumber } from '../src/logic/numbers'
import { dayMood } from '../src/logic/mood'
import { EXERCISES, FAVOURITES } from '../src/data/exercises'
import { suggestProtein } from '../src/logic/protein'
import { cleanReelUrl } from '../src/logic/reels'
import { performances, trend, weeklySets } from '../src/logic/training'
import type { Exercise, SetLog, Workout } from '../src/types'

const set = (weight: number | null, reps: number, done = true): SetLog =>
  ({ id: `${weight}-${reps}`, weight, reps, done })

const workout = (day: string, sets: SetLog[], exerciseId = 'squat'): Workout => ({
  id: day, type: 'strength', day, title: '', minutes: 45, calories: null, heartRate: null,
  exercises: [{ id: day, exerciseId, sets }],
})

const squat: Exercise = {
  id: 'squat', name: 'Squat', muscle: 'quads', secondary: ['glutes'],
  equipment: '', summary: '', steps: [],
}

describe('dates', () => {
  it('starts weeks on Monday', () => {
    expect(startOfWeek('2026-12-28')).toBe('2026-12-28')
    expect(startOfWeek('2027-01-03')).toBe('2026-12-28')
    expect(weekdayIndex('2027-01-03')).toBe(6)
    expect(weekDays('2026-12-30')).toHaveLength(7)
  })
  it('crosses daylight-saving changes', () => {
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26')
  })
})

describe('suggestProtein', () => {
  it('lands in the evidence range of 1.6-2.2 g/kg for building muscle', () => {
    for (const [sex, cm, kg] of [['female', 168, 62], ['male', 180, 80], ['female', 160, 55]] as const) {
      const perKg = suggestProtein(sex, cm, kg, 'build') / kg
      expect(perKg).toBeGreaterThanOrEqual(1.6)
      expect(perKg).toBeLessThanOrEqual(2.25)
    }
  })
  it('responds to every input', () => {
    const base = suggestProtein('female', 168, 65, 'build')
    expect(suggestProtein('male', 168, 65, 'build')).toBeGreaterThan(base)
    expect(suggestProtein('female', 178, 65, 'build')).toBeGreaterThan(base)
    expect(suggestProtein('female', 168, 80, 'build')).toBeGreaterThan(base)
    expect(suggestProtein('female', 168, 65, 'maintain')).toBeLessThan(base)
  })
})

describe('training', () => {
  const find = (id: string) => (id === 'squat' ? squat : undefined)
  it('counts done sets, half for secondary muscles, only in the week', () => {
    const volume = weeklySets(
      [workout('2026-12-28', [set(40, 8), set(40, 8), set(40, 8, false)]), workout('2026-12-20', [set(40, 8)])],
      weekDays('2026-12-28'), find,
    )
    expect(volume.quads).toBe(2)
    expect(volume.glutes).toBe(1)
  })
  it('measures progress in weight, or reps without weight', () => {
    const weighted = performances([workout('2026-12-28', [set(44, 8)]), workout('2026-12-21', [set(40, 8), set(30, 8)])], 'squat')
    expect(weighted.map(p => p.day)).toEqual(['2026-12-21', '2026-12-28'])
    expect(trend(weighted)).toBe(10)
    expect(trend(performances([workout('2026-12-21', [set(null, 10)]), workout('2026-12-28', [set(null, 12)])], 'squat'))).toBe(20)
    expect(trend([])).toBeNull()
  })
})

describe('cleanReelUrl', () => {
  it('strips tracking and accepts share text', () => {
    expect(cleanReelUrl('Look https://www.instagram.com/reel/DAbc_1-x/?igsh=abc==')).toBe('https://www.instagram.com/reel/DAbc_1-x/')
    expect(cleanReelUrl('instagram.com/reels/XYZ')).toBe('https://www.instagram.com/reel/XYZ/')
    expect(cleanReelUrl('https://instagram.com/coach.name/reel/XYZ/')).toBe('https://www.instagram.com/reel/XYZ/')
  })
  it('rejects anything else', () => {
    expect(cleanReelUrl('https://example.com/reel/x')).toBeNull()
    expect(cleanReelUrl('https://www.instagram.com/someone/')).toBeNull()
    expect(cleanReelUrl('javascript:alert(1)')).toBeNull()
  })
})

it('parses numbers with comma or point', () => {
  expect(parseNumber('12,5')).toBe(12.5)
  expect(parseNumber('60')).toBe(60)
  expect(parseNumber('')).toBeNull()
  expect(parseNumber('1e5')).toBeNull()
})

it('has checked every favourite against two sites', () => {
  for (const id of FAVOURITES) {
    const sites = new Set(EXERCISES.find(e => e.id === id)?.sources?.map(s => new URL(s.url).hostname))
    expect(sites.size, id).toBeGreaterThanOrEqual(2)
  }
})

it('gives the pickle a mood that fits the day', () => {
  const day = { training: false, doneToday: 0, minutes: 0, minuteGoal: null, protein: 0, proteinGoal: null }
  expect(dayMood(day)).toBe('sleepy')
  expect(dayMood({ ...day, protein: 20 })).toBe('awake')
  expect(dayMood({ ...day, doneToday: 1, minutes: 30 })).toBe('proud')
  expect(dayMood({ ...day, protein: 100, proteinGoal: 100 })).toBe('cool')
  expect(dayMood({ ...day, training: true, minutes: 90, minuteGoal: 60 })).toBe('focused')
})

it('fills the jar towards the month', () => {
  expect(monthDays('2028-02-10')).toHaveLength(29)
  expect(monthDays('2026-12-28').at(-1)).toBe('2026-12-31')
  expect(addMonths('2027-01-31', -1)).toBe('2026-12-01')
  expect(addMonths('2027-03-31', -1)).toBe('2027-02-01')
  expect(monthGoal(150, 28)).toBe(600)
  expect(monthGoal(150, 31)).toBe(665)
  expect([0, 0.2, 0.5, 0.8, 1.3].map(jarFace)).toEqual(['sad', 'meh', 'content', 'happy', 'party'])
})

describe('Apple Health', () => {
  const run = `<Workout workoutActivityType="HKWorkoutActivityTypeRunning" duration="30.4" durationUnit="min" sourceName="Watch" startDate="2026-12-20 23:30:00 +0100" endDate="2026-12-21 00:00:24 +0100">
   <MetadataEntry key="HKIndoorWorkout" value="0"/>
   <WorkoutStatistics type="HKQuantityTypeIdentifierActiveEnergyBurned" startDate="x" endDate="y" sum="250.6" unit="kcal"/>
   <WorkoutStatistics type="HKQuantityTypeIdentifierHeartRate" startDate="x" endDate="y" average="151.7" minimum="90" maximum="180" unit="count/min"/>
  </Workout>`

  it('reads a workout', () => {
    expect(parseWorkout(run)).toEqual({ healthId: String(Date.UTC(2026, 11, 20, 22, 30)), activity: 'Running', day: '2026-12-20', minutes: 30, calories: 251, heartRate: 152 })
  })
  it('names activities and converts units', () => {
    const one = (type: string, extra = '', inside = '') => parseWorkout(`<Workout workoutActivityType="HKWorkoutActivityType${type}" duration="1800" durationUnit="s" ${extra} startDate="2026-12-20 08:00:00 +0100">${inside}</Workout>`)
    expect(one('TraditionalStrengthTraining')?.activity).toBe('strength')
    expect(one('HighIntensityIntervalTraining')?.activity).toBe('High intensity interval training')
    expect(one('Cycling')?.activity).toBe('Cycling')
    expect(one('Cycling', '', '<MetadataEntry key="HKIndoorWorkout" value="1"/>')?.activity).toBe('Spinning')
    expect(one('Yoga', 'totalEnergyBurned="418.4" totalEnergyBurnedUnit="kJ"')).toMatchObject({ minutes: 30, calories: 100, heartRate: null })
  })
  it('finds workouts however the file is cut up', () => {
    const file = `<HealthData><Record type="a"/>${run}<WorkoutEvent /><Workout workoutActivityType="HKWorkoutActivityTypeYoga" duration="20" durationUnit="min" startDate="2026-12-19 08:00:00 +0100"/></HealthData>`
    for (const size of [1, 7, 100, 5000]) {
      const reader = workoutReader()
      for (let i = 0; i < file.length; i += size) reader.add(file.slice(i, i + size))
      expect([...reader.found.values()].map(w => w.activity)).toEqual(['Running', 'Yoga'])
    }
  })
})

it('recognises activities by name', () => {
  expect(['Morning run', 'Swimming', 'Indoor cycling', 'Hot yoga', 'Reformer pilates', 'Climbing', 'Crunches'].map(n => activityKind('x', n)))
    .toEqual(['running', 'swimming', 'spinning', 'yoga', 'pilates', 'other', 'other'])
  expect(usuallyVigorous('Spinning')).toBe(true)
  expect(usuallyVigorous('Yoga')).toBe(false)
})
