import type { Category } from './categories'
import { blankMinutes, roundUp, setRange, DAY, totals, type Segment } from './segments'

/** 沒記錄的時間超過這個比例，比較的結果不可信 */
const MAX_BLANK = 0.2

type Day = { segments: Segment[]; elapsed: number }

const until = (segments: Segment[], minutes: number) => (minutes < DAY ? setRange(segments, { start: minutes, end: DAY }, null) : segments)

/**
 * 和前一週同期相差幾分鐘，正數是變多。兩週都只算到同一天的同一個時間，
 * 週三才不會拿來和前一週整週比。任一週漏記太多時回傳 null，不顯示比較。
 */
export function compareWeeks(current: Day[], previous: Segment[][], category: Category): number | null {
  const elapsed = current.reduce((sum, d) => sum + d.elapsed, 0)
  const blank = (days: Segment[][]) => days.reduce((sum, segments, i) => sum + blankMinutes(segments, current[i]!.elapsed), 0)
  const total = (days: Segment[][]) =>
    days.reduce((sum, segments, i) => sum + totals(until(segments, roundUp(current[i]!.elapsed)))[category], 0)

  const now = current.map((d) => d.segments)
  if (elapsed === 0 || Math.max(blank(now), blank(previous)) > elapsed * MAX_BLANK) return null
  return total(now) - total(previous)
}
