import { t } from '../i18n'

/**
 * 日期一律用當地時鐘的 YYYY-MM-DD 字串，不存時區。
 * 換時區後舊紀錄不會移動，日光節約時間也不影響一天的長度。
 */
export type DateKey = string

/** 這個時間之前打開 App，預設顯示昨天，方便睡前過了午夜才補記 */
export const DAY_SWITCH_HOUR = 4

const pad = (n: number) => String(n).padStart(2, '0')
const toUtc = (key: DateKey) => {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number]
  return new Date(Date.UTC(y, m - 1, d))
}
const fromUtc = (d: Date): DateKey => d.toISOString().slice(0, 10)

export const isDateKey = (v: unknown): v is DateKey => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = toUtc(v)
  return !Number.isNaN(d.getTime()) && fromUtc(d) === v
}

export const calendarDate = (now: Date): DateKey =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

export function addDays(key: DateKey, days: number): DateKey {
  const d = toUtc(key)
  d.setUTCDate(d.getUTCDate() + days)
  return fromUtc(d)
}

export const daysBetween = (from: DateKey, to: DateKey) => (toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000

/** 打開 App 時預設要看的日期 */
export const homeDate = (now: Date): DateKey =>
  now.getHours() < DAY_SWITCH_HOUR ? addDays(calendarDate(now), -1) : calendarDate(now)

/** 週一是 0，週日是 6 */
export const weekdayIndex = (key: DateKey) => (toUtc(key).getUTCDay() + 6) % 7
export const weekdayName = (key: DateKey) => t.weekdays[weekdayIndex(key)]!
export const isWeekend = (key: DateKey) => weekdayIndex(key) >= 5

/** 該日所在那一週的七天，從週一開始 */
export function weekOf(key: DateKey): DateKey[] {
  const monday = addDays(key, -weekdayIndex(key))
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

export const shortDate = (key: DateKey) => {
  const [, m, d] = key.split('-').map(Number)
  return `${m}/${d}`
}

/** 這一天到現在為止過了幾分鐘：過去的日子是整天，未來是 0 */
export function elapsedMinutes(key: DateKey, now: Date): number {
  const today = calendarDate(now)
  if (key !== today) return key < today ? 1440 : 0
  return now.getHours() * 60 + now.getMinutes()
}
