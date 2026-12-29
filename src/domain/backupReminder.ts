import { addDays, type DateKey } from './date'

const DAY_MS = 86_400_000
/** 超過幾天沒備份就提醒 */
export const BACKUP_EVERY = 30
/** 關閉提醒後，隔幾天再出現 */
const SNOOZE_DAYS = 14

type State = {
  now: number
  today: DateKey
  /** 第一筆紀錄的日期，沒有紀錄就不用備份 */
  firstDate: DateKey | undefined
  lastBackupAt: number | null
  closedAt: number | null
}

export function isBackupDue({ now, today, firstDate, lastBackupAt, closedAt }: State): boolean {
  if (!firstDate) return false
  if (closedAt !== null && now - closedAt < SNOOZE_DAYS * DAY_MS) return false
  // 從來沒備份過，就從開始使用那天算起
  return lastBackupAt !== null ? now - lastBackupAt >= BACKUP_EVERY * DAY_MS : firstDate <= addDays(today, -BACKUP_EVERY)
}
