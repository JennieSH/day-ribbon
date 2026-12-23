import { GOAL_IDS, isCategory } from '../domain/categories'
import { isDateKey } from '../domain/date'
import { isOrdered, isRoutine, isSegment } from '../domain/segments'
import { db, getSettings, upgradeSettings, type DayRecord, type Settings } from './db'

export type Backup = {
  app: 'day-ribbon'
  version: 1
  exportedAt: number
  days: DayRecord[]
  settings: Settings
}

export const createBackup = (now = Date.now()): Promise<Backup> =>
  db.transaction('r', db.days, db.meta, async () => ({
    app: 'day-ribbon',
    version: 1,
    exportedAt: now,
    days: await db.days.toArray(),
    settings: await getSettings(),
  }))

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const isDay = (v: unknown) =>
  isObject(v) &&
  isDateKey(v.date) &&
  typeof v.edited === 'boolean' &&
  Array.isArray(v.segments) &&
  v.segments.every(isSegment) &&
  isOrdered(v.segments)

export const isGoal = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 168

const isSettings = (v: unknown) =>
  isObject(v) &&
  [v.weekday, v.weekend].every((list) => Array.isArray(list) && list.every(isRoutine)) &&
  isObject(v.names) &&
  Object.entries(v.names).every(([id, name]) => isCategory(id) && typeof name === 'string' && name !== '') &&
  isObject(v.goals) &&
  Object.entries(v.goals).every(([id, goal]) => isCategory(id) && GOAL_IDS.includes(id) && isGoal(goal))

/** 還原會覆蓋全部資料，所以先完整檢查，有問題就丟出可以直接給使用者看的錯誤 */
export function parseBackup(source: string): Backup {
  let data: unknown
  try {
    data = JSON.parse(source)
  } catch {
    throw new Error('檔案不完整，或不是備份檔。')
  }
  if (!isObject(data) || data.app !== 'day-ribbon') throw new Error('這不是 day-ribbon 的備份檔。')
  if (data.version !== 1) throw new Error('備份檔的版本不符，請先更新 App。')
  if (!Number.isFinite(data.exportedAt)) throw new Error('備份檔缺少日期。')
  const { days } = data
  if (!Array.isArray(days) || !days.every(isDay) || new Set(days.map((d) => d.date)).size !== days.length)
    throw new Error('備份檔的時間紀錄有誤，沒有還原任何資料。')
  const settings = isObject(data.settings) && upgradeSettings(data.settings)
  if (!isSettings(settings)) throw new Error('備份檔的設定有誤，沒有還原任何資料。')
  return { ...data, settings } as Backup
}

/** 完整覆蓋。放在同一個 transaction，中途失敗會整個取消，保留原本的資料。 */
export const restoreBackup = (backup: Backup) =>
  db.transaction('rw', db.days, db.meta, async () => {
    await db.days.clear()
    await db.days.bulkAdd(backup.days)
    await db.meta.put({ key: 'app', settings: backup.settings, lastBackupAt: backup.exportedAt })
  })
