import { expect, test } from 'vitest'
import { blankMinutes, expandRoutines, hasOverlap, hours, openGaps, setRange, totals, withGaps, workdays, type Segment } from './segments'

const seg = (start: number, end: number, category: Segment['category']): Segment => ({ start: start * 60, end: end * 60, category })
const range = (start: number, end: number) => ({ start: start * 60, end: end * 60 })

test('蓋掉一段的中間會切成兩段', () => {
  expect(setRange([seg(9, 12, 'work')], range(10, 11), 'scroll')).toEqual([seg(9, 10, 'work'), seg(10, 11, 'scroll'), seg(11, 12, 'work')])
})

test('跨過多段時全部蓋掉，相鄰同類會合併', () => {
  const day = [seg(8, 9, 'life'), seg(9, 12, 'work'), seg(12, 13, 'scroll')]
  expect(setRange(day, range(8.5, 12), 'scroll')).toEqual([seg(8, 8.5, 'life'), seg(8.5, 13, 'scroll')])
})

test('清除會留下空白，也不改動原本的陣列', () => {
  const day = [seg(8, 9, 'life'), seg(9, 12, 'work')]
  expect(setRange(day, range(9, 12), null)).toEqual([seg(8, 9, 'life')])
  expect(day).toHaveLength(2)
})

test('跨午夜的睡眠分到凌晨和深夜', () => {
  expect(expandRoutines([seg(23.5, 7.5, 'sleep')])).toEqual([seg(0, 7.5, 'sleep'), seg(23.5, 24, 'sleep')])
  expect(expandRoutines([seg(22, 0, 'sleep')])).toEqual([seg(22, 24, 'sleep')])
})

test('判斷作息是否重疊，包含跨午夜', () => {
  expect(hasOverlap([seg(0, 8, 'sleep'), seg(8, 9, 'life')])).toBe(false)
  expect(hasOverlap([seg(23, 7, 'sleep'), seg(6, 8, 'life')])).toBe(true)
})

test('補上空白後剛好是 24 小時', () => {
  const slots = withGaps([seg(0, 8, 'sleep'), seg(9, 12, 'work')])
  expect(slots.map((s) => s.category)).toEqual(['sleep', null, 'work', null])
  expect(slots.reduce((sum, s) => sum + s.end - s.start, 0)).toBe(1440)
  expect(withGaps([])).toEqual([{ start: 0, end: 1440, category: null }])
})

test('今天還沒到的空白不用補，已開始的可以填到午夜', () => {
  const day = [seg(0, 8, 'sleep'), seg(12, 13, 'work')]
  expect(openGaps(day, 10 * 60)).toEqual([range(8, 12)])
  expect(openGaps(day, 14 * 60)).toEqual([range(8, 12), range(13, 24)])
  expect(blankMinutes(day, 14 * 60)).toBe(5 * 60)
  expect(blankMinutes(day, 14 * 60 + 20)).toBe(5 * 60)
})

test('時數和工作天換算', () => {
  expect(totals([seg(0, 1.5, 'scroll'), seg(20, 22, 'scroll')]).scroll).toBe(210)
  expect(hours(210)).toBe('3.5')
  expect(workdays(210)).toBeNull()
  expect(workdays(240)).toBe('0.5')
  expect(workdays(17 * 60)).toBe('2.1')
})
