import Dexie, { type EntityTable } from 'dexie'
import type { Goals, Names } from '../domain/categories'
import type { DateKey } from '../domain/date'
import type { Running } from '../domain/running'
import type { Routine, Segment } from '../domain/segments'

/** edited 為 false 代表內容還是範本原樣，沒有自己改過 */
export type DayRecord = { date: DateKey; segments: Segment[]; edited: boolean }

export type Settings = {
  weekday: Routine[]
  weekend: Routine[]
  names: Names
  goals: Goals
}

type Meta = { key: 'app'; settings?: Settings; lastBackupAt?: number; reminderClosedAt?: number; running?: Running | null }

// GitHub Pages 上的專案共用同一個網域，資料庫名稱要獨立
export const db = new Dexie('day-ribbon') as Dexie & {
  days: EntityTable<DayRecord, 'date'>
  meta: EntityTable<Meta, 'key'>
}

db.version(1).stores({ days: 'date', meta: 'key' })

const SLEEP: Routine = { start: 0, end: 480, category: 'sleep' }
export const DEFAULT_SETTINGS: Settings = { weekday: [SLEEP], weekend: [SLEEP], names: {}, goals: { job: 16 } }

/** 舊版只有求職準備一個目標，存在 goalHours。舊資料和舊備份檔都要轉換。 */
export function upgradeSettings<T extends object>(settings: T) {
  if (!('goalHours' in settings)) return settings
  const { goalHours, ...rest } = settings
  return { ...rest, goals: goalHours === null ? {} : { job: goalHours } }
}

const getMeta = async (): Promise<Meta> => (await db.meta.get('app')) ?? { key: 'app' }
const updateMeta = (changes: Partial<Meta>) =>
  db.transaction('rw', db.meta, async () => {
    await db.meta.put({ ...(await getMeta()), ...changes })
  })

export const getSettings = async () => upgradeSettings((await getMeta()).settings ?? DEFAULT_SETTINGS) as Settings
export const updateSettings = (changes: Partial<Settings>) =>
  db.transaction('rw', db.meta, async () => {
    await updateMeta({ settings: { ...(await getSettings()), ...changes } })
  })
/** 從資料庫讀最新的目標再改，剛輸入的時數才不會被接著按的按鈕蓋掉 */
export const updateGoals = (change: (goals: Goals) => Goals) =>
  db.transaction('rw', db.meta, async () => {
    await updateSettings({ goals: change((await getSettings()).goals) })
  })

export const getLastBackupAt = async () => (await getMeta()).lastBackupAt ?? null
export const getRunning = async () => (await getMeta()).running ?? null
export const setRunning = (running: Running | null) => updateMeta({ running })
export const getReminderClosedAt = async () => (await getMeta()).reminderClosedAt ?? null
export const setReminderClosedAt = (reminderClosedAt: number) => updateMeta({ reminderClosedAt })
export const setLastBackupAt = (lastBackupAt: number) => updateMeta({ lastBackupAt })
