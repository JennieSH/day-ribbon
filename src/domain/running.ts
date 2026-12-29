import { isCategory, type Category } from './categories'
import { addDays, calendarDate, daysBetween, isDateKey, type DateKey } from './date'
import { DAY, setRange, STEP, type Range, type Segment } from './segments'

/** 正在做的事。和紀錄一樣只存當地時鐘的日期和時間。 */
export type Running = { date: DateKey; start: number; category: Category }

export const isRunning = (v: unknown): v is Running => {
  if (typeof v !== 'object' || v === null) return false
  const { date, start, category } = v as Record<string, unknown>
  return isDateKey(date) && typeof start === 'number' && start >= 0 && start < DAY && start % STEP === 0 && isCategory(category)
}

/** 超過這麼久沒切換，多半是忘了，不自動填滿 */
const MAX_MINUTES = 240

const nearest = (minutes: number) => Math.round(minutes / STEP) * STEP

/** 從某天 0 點到現在的分鐘數，跨日會超過 1440 */
const minutesSince = (date: DateKey, now: Date) => daysBetween(date, calendarDate(now)) * DAY + now.getHours() * 60 + now.getMinutes()

export function startNow(category: Category, now: Date): Running {
  const date = calendarDate(now)
  const start = nearest(minutesSince(date, now))
  return start < DAY ? { date, start, category } : { date: addDays(date, 1), start: 0, category }
}

/** 忘了切換，或是往回調時區讓開始時間變成未來 */
export function isStale(running: Running, now: Date): boolean {
  const minutes = minutesSince(running.date, now) - running.start
  return minutes > MAX_MINUTES || minutes < -STEP
}

/** 從開始到 end 拆成每一天的範圍 */
function split({ date, start }: Running, end: number): (Range & { date: DateKey })[] {
  const ranges = []
  for (let day = 0; day * DAY < end; day++) {
    const range = { date: addDays(date, day), start: Math.max(0, start - day * DAY), end: Math.min(DAY, end - day * DAY) }
    if (range.start < range.end) ranges.push(range)
  }
  return ranges
}

/** 現在結束的話要存的範圍，取到最近的半小時。太短就是空的。 */
export const finishNow = (running: Running, now: Date) => split(running, nearest(minutesSince(running.date, now)))

/** 畫面上先把正在做的事畫出來，還沒存檔 */
export function showRunning(segments: Segment[], date: DateKey, running: Running | null, now: Date): Segment[] {
  if (!running || isStale(running, now)) return segments
  const end = Math.max(running.start + STEP, Math.ceil(minutesSince(running.date, now) / STEP) * STEP)
  const range = split(running, end).find((r) => r.date === date)
  return range ? setRange(segments, range, running.category) : segments
}
