import Dexie, { type EntityTable } from 'dexie'
import type { Names } from '../domain/categories'
import type { DateKey } from '../domain/date'
import type { Running } from '../domain/running'
import type { Routine, Segment } from '../domain/segments'

/** edited 為 false 代表內容還是範本原樣，沒有自己改過 */
export type DayRecord = { date: DateKey; segments: Segment[]; edited: boolean }

export type Settings = {
  weekday: Routine[]
  weekend: Routine[]
  names: Names
  /** 求職準備的每週目標，null 是不設目標 */
  goalHours: number | null
}

type Meta = { key: 'app'; settings?: Settings; lastBackupAt?: number; running?: Running | null }

// GitHub Pages 上的專案共用同一個網域，資料庫名稱要獨立
export const db = new Dexie('day-ribbon') as Dexie & {
  days: EntityTable<DayRecord, 'date'>
  meta: EntityTable<Meta, 'key'>
}

db.version(1).stores({ days: 'date', meta: 'key' })

const SLEEP: Routine = { start: 0, end: 480, category: 'sleep' }
export const DEFAULT_SETTINGS: Settings = { weekday: [SLEEP], weekend: [SLEEP], names: {}, goalHours: 16 }

const getMeta = async (): Promise<Meta> => (await db.meta.get('app')) ?? { key: 'app' }
const updateMeta = (changes: Partial<Meta>) =>
  db.transaction('rw', db.meta, async () => {
    await db.meta.put({ ...(await getMeta()), ...changes })
  })

export const getSettings = async () => (await getMeta()).settings ?? DEFAULT_SETTINGS
export const updateSettings = (changes: Partial<Settings>) =>
  db.transaction('rw', db.meta, async () => {
    await updateMeta({ settings: { ...(await getSettings()), ...changes } })
  })

export const getLastBackupAt = async () => (await getMeta()).lastBackupAt ?? null
export const getRunning = async () => (await getMeta()).running ?? null
export const setRunning = (running: Running | null) => updateMeta({ running })
export const setLastBackupAt = (lastBackupAt: number) => updateMeta({ lastBackupAt })
