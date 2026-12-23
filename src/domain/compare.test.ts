import { expect, test } from 'vitest'
import { compareWeeks } from './compare'
import type { Segment } from './segments'

const day = (scrollFrom: number, scrollTo: number): Segment[] =>
  [
    { start: 0, end: scrollFrom * 60, category: 'sleep' as const },
    { start: scrollFrom * 60, end: scrollTo * 60, category: 'scroll' as const },
    { start: scrollTo * 60, end: 1440, category: 'life' as const },
  ].filter((s) => s.start < s.end)
const week = (segments: Segment[]) => Array.from({ length: 7 }, () => segments)
const full = (days: Segment[][]) => days.map((segments) => ({ segments, elapsed: 1440 }))

test('兩個完整的週相減', () => {
  expect(compareWeeks(full(week(day(20, 22))), week(day(20, 23)), 'scroll')).toBe(-7 * 60)
})

test('本週只和前一週的同一天同一個時間比', () => {
  // 現在是週二 21:00；前一週二的 21:00 之後不算
  const elapsed = [1440, 21 * 60, 0, 0, 0, 0, 0]
  const current = [day(20, 22), day(20, 21), [], [], [], [], []].map((segments, i) => ({ segments, elapsed: elapsed[i]! }))
  expect(compareWeeks(current, week(day(20, 24)), 'scroll')).toBe(3 * 60 - 5 * 60)
})

test('漏記太多就不比較', () => {
  const previous = week(day(20, 22))
  expect(compareWeeks(full(week(day(20, 22))), [[], [], ...previous.slice(2)], 'scroll')).toBeNull()
  expect(compareWeeks(full([[], [], ...previous.slice(2)]), previous, 'scroll')).toBeNull()
})
