import type { Category } from '../domain/categories'
import { shortDate, weekdayIndex, type DateKey } from '../domain/date'
import { DAY, type Segment } from '../domain/segments'

export type HistoryDay = { date: DateKey; segments: Segment[]; elapsed: number }

const AXIS = 22
const GUTTER = 44
const LABEL_GAP = 14

/** 三個月剛好一個畫面；天數少時不要拉得太粗，天數多時改成往下捲 */
export const rowHeight = (count: number, available: number) => Math.min(14, Math.max(3, Math.floor((available / count) * 2) / 2))

/** 點的位置是第幾天，點在外面回傳 null */
export function rowAt(y: number, count: number, row: number): number | null {
  const index = Math.floor((y - AXIS) / row)
  return index >= 0 && index < count ? index : null
}

export const historyHeight = (count: number, row: number) => AXIS + count * row

type Options = { width: number; row: number; focus: Category | null }

const color = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim()

export function drawHistory(ctx: CanvasRenderingContext2D, days: HistoryDay[], { width, row, focus }: Options) {
  const bandWidth = width - GUTTER
  const x = (minutes: number) => GUTTER + (minutes / DAY) * bandWidth
  // 對齊實體像素，列與列之間才不會出現深淺不一的細線
  const { a: scale } = ctx.getTransform()
  const snap = (v: number) => Math.round(v * scale) / scale

  ctx.font = '13px -apple-system, "PingFang TC", sans-serif'
  ctx.fillStyle = color('ink2')
  ctx.textBaseline = 'top'
  for (const hour of [0, 6, 12, 18, 24]) {
    ctx.textAlign = hour === 0 ? 'left' : hour === 24 ? 'right' : 'center'
    ctx.fillText(String(hour), x(hour * 60), 0)
  }

  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const firstMonday = (7 - weekdayIndex(days[0]!.date)) % 7
  days.forEach(({ date, segments, elapsed }, i) => {
    const y = snap(AXIS + i * row)
    const height = snap(AXIS + (i + 1) * row) - y - (row >= 5 ? 1 : 0)
    // 每週一標日期，開頭離週一太近就不標，免得疊字
    if (weekdayIndex(date) === 0 || (i === 0 && firstMonday * row >= LABEL_GAP)) {
      ctx.globalAlpha = 1
      ctx.fillStyle = color('ink2')
      ctx.fillText(shortDate(date), 0, y + height / 2)
    }
    ctx.globalAlpha = 0.45
    ctx.fillStyle = color('line')
    ctx.fillRect(GUTTER, y, x(elapsed) - GUTTER, height)
    for (const s of segments) {
      ctx.globalAlpha = focus && focus !== s.category ? 0.12 : 1
      ctx.fillStyle = color(s.category)
      ctx.fillRect(x(s.start), y, x(s.end) - x(s.start), height)
    }
  })
  ctx.globalAlpha = 1
}
