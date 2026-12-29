import { GOAL_IDS, isCategory } from '../domain/categories'
import { calendarDate, isDateKey } from '../domain/date'
import { isRunning, type Running } from '../domain/running'
import { isOrdered, isRoutine, isSegment } from '../domain/segments'
import { t } from '../i18n'
import { db, getRunning, getSettings, upgradeSettings, type DayRecord, type Settings } from './db'

export type Backup = {
  app: 'day-ribbon'
  version: 1
  exportedAt: number
  days: DayRecord[]
  settings: Settings
  /** 正在做的事。較早的備份檔沒有這一欄。 */
  running: Running | null
}

export const createBackup = (now = Date.now()): Promise<Backup> =>
  db.transaction('r', db.days, db.meta, async () => ({
    app: 'day-ribbon',
    version: 1,
    exportedAt: now,
    days: await db.days.toArray(),
    settings: await getSettings(),
    running: await getRunning(),
  }))

/** 分享選單不一定接受 .json，所以用 .txt */
export function backupFileName(now: Date) {
  const time = [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, '0')).join('')
  return `day-ribbon-backup-${calendarDate(now).replaceAll('-', '')}-${time}.txt`
}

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
    throw new Error(t.backupErrors.unreadable)
  }
  if (!isObject(data) || data.app !== 'day-ribbon') throw new Error(t.backupErrors.wrongApp)
  if (data.version !== 1) throw new Error(t.backupErrors.version)
  if (!Number.isFinite(data.exportedAt)) throw new Error(t.backupErrors.date)
  const { days } = data
  if (!Array.isArray(days) || !days.every(isDay) || new Set(days.map((d) => d.date)).size !== days.length)
    throw new Error(t.backupErrors.days)
  const settings = isObject(data.settings) && upgradeSettings(data.settings)
  if (!isSettings(settings)) throw new Error(t.backupErrors.settings)
  const running = data.running ?? null
  if (running !== null && !isRunning(running)) throw new Error(t.backupErrors.days)
  return { ...data, settings, running } as Backup
}

/** 完整覆蓋。放在同一個 transaction，中途失敗會整個取消，保留原本的資料。 */
export const restoreBackup = (backup: Backup) =>
  db.transaction('rw', db.days, db.meta, async () => {
    await db.days.clear()
    await db.days.bulkAdd(backup.days)
    await db.meta.put({ key: 'app', settings: backup.settings, lastBackupAt: backup.exportedAt, running: backup.running })
  })

/** 回到第一次使用的狀態。同網域還有其他專案，只能刪 day-ribbon 自己的資料，不能用 localStorage.clear()。 */
export async function clearAllData() {
  await db.transaction('rw', db.days, db.meta, async () => {
    await db.days.clear()
    await db.meta.clear()
  })
  for (const key of Object.keys(localStorage)) if (key.startsWith('day-ribbon:')) localStorage.removeItem(key)
}
