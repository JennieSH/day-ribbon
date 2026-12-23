import { expect, test } from 'vitest'
import { historyHeight, rowAt, rowHeight } from './historyCanvas'

test('90 天放得進一個畫面，一年改成往下捲', () => {
  expect(historyHeight(90, rowHeight(90, 560))).toBeLessThanOrEqual(582)
  expect(rowHeight(365, 560)).toBe(3)
  expect(rowHeight(1, 560)).toBe(14)
})

test('點的位置對應到正確的一天', () => {
  expect(rowAt(10, 90, 6)).toBeNull()
  expect(rowAt(22, 90, 6)).toBe(0)
  expect(rowAt(22 + 6 * 89 + 5, 90, 6)).toBe(89)
  expect(rowAt(22 + 6 * 90, 90, 6)).toBeNull()
})
