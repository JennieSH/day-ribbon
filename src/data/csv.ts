import { nameOf, type Names } from '../domain/categories'
import { weekdayName } from '../domain/date'
import { clock, hours } from '../domain/segments'
import type { DayRecord } from './db'

const cell = (value: string) => (/[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value)

/** 一段時間一列，沒記錄的時間不列。開頭的 BOM 讓 Excel 正確顯示中文。 */
export function toCsv(days: DayRecord[], names: Names): string {
  const rows = days
    .toSorted((a, b) => a.date.localeCompare(b.date))
    .flatMap(({ date, segments }) =>
      segments.map((s) => [date, weekdayName(date), clock(s.start), clock(s.end), nameOf(s.category, names), hours(s.end - s.start)]),
    )
  return '\uFEFF' + [['日期', '星期', '開始', '結束', '類別', '時數'], ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'
}
