import { expect, test } from 'vitest'
import { toCsv } from './csv'

test('依日期排序，一段一列，使用自訂名稱', () => {
  const csv = toCsv(
    [
      { date: '2027-01-07', edited: true, segments: [{ start: 1350, end: 1440, category: 'scroll' }] },
      { date: '2027-01-06', edited: false, segments: [{ start: 0, end: 480, category: 'sleep' }] },
    ],
    { scroll: '滑,"手機"' },
  )
  expect(csv).toBe(
    '\uFEFF日期,星期,開始,結束,類別,時數\r\n2027-01-06,三,00:00,08:00,睡覺,8\r\n2027-01-07,四,22:30,24:00,"滑,""手機""",1.5\r\n',
  )
})
