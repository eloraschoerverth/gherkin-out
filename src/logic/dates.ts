import type { Day } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')

/** Noon avoids daylight-saving shifts when adding days. */
const toDate = (day: Day) => new Date(`${day}T12:00:00`)

export const toDay = (date: Date): Day =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function addDays(day: Day, count: number): Day {
  const date = toDate(day)
  date.setDate(date.getDate() + count)
  return toDay(date)
}

/** Monday = 0 … Sunday = 6 */
export const weekdayIndex = (day: Day) => (toDate(day).getDay() + 6) % 7

export const startOfWeek = (day: Day) => addDays(day, -weekdayIndex(day))

export const weekDays = (day: Day): Day[] => {
  const monday = startOfWeek(day)
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export const formatDay = (day: Day, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', options).format(toDate(day))

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const addMonths = (day: Day, count: number): Day => {
  const date = toDate(day)
  return toDay(new Date(date.getFullYear(), date.getMonth() + count, 1, 12))
}

export const monthDays = (day: Day): Day[] => {
  const date = toDate(day)
  const length = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  return Array.from({ length }, (_, i) => `${day.slice(0, 8)}${pad(i + 1)}`)
}
