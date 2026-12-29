import { expect, test } from 'vitest'
import { isBackupDue } from './backupReminder'

const DAY = 86_400_000
const now = new Date(2027, 0, 20, 12).getTime()
const state = { now, today: '2027-01-20', firstDate: '2026-12-21', lastBackupAt: null, closedAt: null } as const

test('超過 30 天沒備份才提醒，沒備份過就從第一筆紀錄算起', () => {
  expect(isBackupDue(state)).toBe(true)
  expect(isBackupDue({ ...state, firstDate: '2026-12-22' })).toBe(false)
  expect(isBackupDue({ ...state, firstDate: undefined })).toBe(false)
  expect(isBackupDue({ ...state, lastBackupAt: now - 30 * DAY })).toBe(true)
  expect(isBackupDue({ ...state, lastBackupAt: now - 29 * DAY })).toBe(false)
})

test('關閉後 14 天內不提醒，之後若還沒備份會再出現', () => {
  expect(isBackupDue({ ...state, closedAt: now })).toBe(false)
  expect(isBackupDue({ ...state, closedAt: now - 14 * DAY + 1 })).toBe(false)
  expect(isBackupDue({ ...state, closedAt: now - 14 * DAY })).toBe(true)
  expect(isBackupDue({ ...state, closedAt: now - 14 * DAY, lastBackupAt: now - DAY })).toBe(false)
})
