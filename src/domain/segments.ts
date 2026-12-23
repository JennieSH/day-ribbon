import { CATEGORY_IDS, isCategory, type Category } from './categories'

/** 一格 30 分鐘 */
export const STEP = 30
export const DAY = 1440

/** 時間是當天 0 點起算的分鐘數，end 不包含在內。空白不存，由 withGaps 補出來。 */
export type Range = { start: number; end: number }
export type Segment = Range & { category: Category }
export type Slot = Range & { category: Category | null }

/** 範本的一段作息。end 小於等於 start 代表跨過午夜。 */
export type Routine = Segment

const isStep = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v / STEP) && v >= 0 && v <= DAY

export const isSegment = (v: unknown): v is Segment => {
  const s = v as Segment | null
  return typeof s === 'object' && s !== null && isStep(s.start) && isStep(s.end) && s.start < s.end && isCategory(s.category)
}

export const isRoutine = (v: unknown): v is Routine => {
  const s = v as Routine | null
  return typeof s === 'object' && s !== null && isStep(s.start) && s.start < DAY && isStep(s.end) && s.start !== s.end && isCategory(s.category)
}

/** 依時間排好，而且互不重疊 */
export const isOrdered = (segments: Segment[]) => segments.every((s, i) => i === 0 || segments[i - 1]!.end <= s.start)

/** 把一段時間改成某個類別，蓋掉原本的內容；null 是清成空白。相鄰的同類會合併。 */
export function setRange(segments: Segment[], { start, end }: Range, category: Category | null): Segment[] {
  const next = segments.flatMap((s) => [
    ...(s.start < start ? [{ ...s, end: Math.min(s.end, start) }] : []),
    ...(s.end > end ? [{ ...s, start: Math.max(s.start, end) }] : []),
  ])
  if (category) next.push({ start, end, category })
  next.sort((a, b) => a.start - b.start)

  const merged: Segment[] = []
  for (const s of next) {
    const last = merged.at(-1)
    if (last && last.category === s.category && last.end === s.start) last.end = s.end
    else merged.push({ ...s })
  }
  return merged
}

/** 跨午夜的作息拆成當天凌晨和當天深夜兩段。重疊時後面的蓋過前面的。 */
export function expandRoutines(routines: Routine[]): Segment[] {
  return routines.reduce<Segment[]>((day, { start, end, category }) => {
    if (start < end) return setRange(day, { start, end }, category)
    const morning = end > 0 ? setRange(day, { start: 0, end }, category) : day
    return setRange(morning, { start, end: DAY }, category)
  }, [])
}

export function hasOverlap(routines: Routine[]): boolean {
  const expected = routines.reduce((sum, r) => sum + (r.start < r.end ? r.end - r.start : DAY - r.start + r.end), 0)
  return covered(expandRoutines(routines)) < expected
}

/** 加上空白段，拼成完整的 24 小時 */
export function withGaps(segments: Segment[]): Slot[] {
  const slots: Slot[] = []
  let at = 0
  for (const s of segments) {
    if (s.start > at) slots.push({ start: at, end: s.start, category: null })
    slots.push(s)
    at = s.end
  }
  if (at < DAY) slots.push({ start: at, end: DAY, category: null })
  return slots
}

/** 還要補的空白。今天還沒到的時間不算，但已經開始的空白保留完整長度，睡前可以一次填到午夜。 */
export const openGaps = (segments: Segment[], elapsed: number): Range[] =>
  withGaps(segments)
    .filter((s) => s.category === null && s.start < elapsed)
    .map(({ start, end }) => ({ start, end }))

/** 已經過去、但沒有記錄的分鐘數，只算完整的格子 */
export const blankMinutes = (segments: Segment[], elapsed: number) =>
  openGaps(segments, elapsed).reduce((sum, g) => sum + Math.min(g.end, Math.floor(elapsed / STEP) * STEP) - g.start, 0)

export const covered = (segments: Segment[]) => segments.reduce((sum, s) => sum + s.end - s.start, 0)

export function totals(segments: Segment[]): Record<Category, number> {
  const result = Object.fromEntries(CATEGORY_IDS.map((id) => [id, 0])) as Record<Category, number>
  for (const s of segments) result[s.category] += s.end - s.start
  return result
}

export const roundUp = (minutes: number) => Math.min(DAY, Math.ceil(minutes / STEP) * STEP)
export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
export const hours = (minutes: number) => String(Math.round(minutes / 6) / 10)

/** 換算成幾個 8 小時的工作天。不滿 4 小時不換算。 */
export const workdays = (minutes: number): string | null => (minutes >= 240 ? hours(minutes / 8) : null)
