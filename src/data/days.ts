import type { Category } from '../domain/categories'
import { addDays, homeDate, isWeekend, type DateKey } from '../domain/date'
import { expandRoutines, setRange, type Range, type Segment } from '../domain/segments'
import { db, getSettings, type DayRecord } from './db'

const fromTemplate = async (date: DateKey): Promise<DayRecord> => {
  const settings = await getSettings()
  return { date, segments: expandRoutines(isWeekend(date) ? settings.weekend : settings.weekday), edited: false }
}

/**
 * 打開某一天時帶入範本。只自動處理昨天和今天：更早的日子若沒打開過就保持空白，
 * 免得往回翻的時候，把沒在用 App 的日子都變成作息正常。
 * 今天若還沒自己改過，會跟著最新的範本更新。
 */
export const openDay = (date: DateKey, now: Date) =>
  db.transaction('rw', db.days, db.meta, async () => {
    const home = homeDate(now)
    if (date < addDays(home, -1)) return
    const existing = await db.days.get(date)
    if (existing && (existing.edited || date < home)) return
    await db.days.put(await fromTemplate(date))
  })

/** 更早的日子由使用者自己決定要不要帶入，已有的內容不動 */
export const applyTemplate = (date: DateKey) =>
  db.transaction('rw', db.days, db.meta, async () => {
    if (!(await db.days.get(date))) await db.days.add(await fromTemplate(date))
  })

const edit = (date: DateKey, change: (segments: Segment[]) => Segment[]) =>
  db.transaction('rw', db.days, async () => {
    const segments = change((await db.days.get(date))?.segments ?? [])
    await db.days.put({ date, segments, edited: true })
    return segments
  })

export const fillRange = (date: DateKey, range: Range, category: Category | null) =>
  edit(date, (segments) => setRange(segments, range, category))

/** 改一段既有紀錄的時間或類別。縮短後空出來的時間變成空白。 */
export const replaceSegment = (date: DateKey, from: Range, to: Segment) =>
  edit(date, (segments) => setRange(setRange(segments, from, null), to, to.category))
