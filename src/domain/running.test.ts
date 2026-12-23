import { expect, test } from 'vitest'
import { finishNow, isStale, showRunning, startNow } from './running'

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute)
const job = (day: number, hour: number, minute = 0) => startNow('job', at(day, hour, minute))

test('開始和結束都取到最近的半小時', () => {
  expect(job(6, 9, 10)).toEqual({ date: '2027-01-06', start: 540, category: 'job' })
  expect(finishNow(job(6, 9, 10), at(6, 10, 20))).toEqual([{ date: '2027-01-06', start: 540, end: 630 }])
})

test('快到午夜時開始，算隔天 0 點', () => {
  expect(job(6, 23, 50)).toEqual({ date: '2027-01-07', start: 0, category: 'job' })
  expect(isStale(job(6, 23, 50), at(6, 23, 51))).toBe(false)
})

test('太短的不留紀錄', () => {
  expect(finishNow(job(6, 9), at(6, 9, 10))).toEqual([])
})

test('跨午夜分到兩天', () => {
  expect(finishNow(job(6, 23), at(7, 1))).toEqual([
    { date: '2027-01-06', start: 1380, end: 1440 },
    { date: '2027-01-07', start: 0, end: 60 },
  ])
})

test('超過 4 小時或時間倒退，算是忘了切換', () => {
  expect(isStale(job(6, 9), at(6, 13))).toBe(false)
  expect(isStale(job(6, 9), at(6, 13, 1))).toBe(true)
  expect(isStale(job(6, 9), at(5, 22))).toBe(true)
})

test('畫面上蓋到目前這一格，忘了切換就不畫', () => {
  expect(showRunning([], '2027-01-06', job(6, 9), at(6, 9, 1))).toEqual([{ start: 540, end: 570, category: 'job' }])
  expect(showRunning([], '2027-01-06', job(6, 9), at(6, 10, 10))).toEqual([{ start: 540, end: 630, category: 'job' }])
  expect(showRunning([], '2027-01-05', job(6, 9), at(6, 10))).toEqual([])
  expect(showRunning([], '2027-01-06', job(6, 9), at(6, 14))).toEqual([])
})
