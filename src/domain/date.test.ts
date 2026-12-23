import { expect, test } from 'vitest'
import { addDays, elapsedMinutes, homeDate, isDateKey, isWeekend, weekOf } from './date'

test('凌晨 4 點前預設看昨天', () => {
  expect(homeDate(new Date(2027, 0, 1, 3, 59))).toBe('2026-12-31')
  expect(homeDate(new Date(2027, 0, 1, 4, 0))).toBe('2027-01-01')
})

test('一週從週一到週日，可以跨年', () => {
  const week = weekOf('2027-01-03')
  expect(week[0]).toBe('2026-12-28')
  expect(week[6]).toBe('2027-01-03')
  expect(week.map(isWeekend)).toEqual([false, false, false, false, false, true, true])
})

test('日光節約時間切換日前後仍然是相鄰的兩天', () => {
  expect(addDays('2027-03-13', 1)).toBe('2027-03-14')
  expect(addDays('2027-03-14', 1)).toBe('2027-03-15')
})

test('已經過的分鐘數', () => {
  const now = new Date(2027, 0, 5, 14, 20)
  expect(elapsedMinutes('2027-01-04', now)).toBe(1440)
  expect(elapsedMinutes('2027-01-05', now)).toBe(860)
  expect(elapsedMinutes('2027-01-06', now)).toBe(0)
})

test('不存在的日期不算日期', () => {
  expect(isDateKey('2027-02-28')).toBe(true)
  expect(isDateKey('2027-02-30')).toBe(false)
  expect(isDateKey('2027-13-01')).toBe(false)
})
