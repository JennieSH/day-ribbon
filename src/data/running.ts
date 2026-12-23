import type { Category } from '../domain/categories'
import { finishNow, isStale, startNow } from '../domain/running'
import { fillRange, openDay } from './days'
import { db, getRunning, setRunning } from './db'

/** 結束正在做的事並存檔，再開始下一件；null 是只結束。忘了切換的那段不存。 */
export const switchTo = (category: Category | null, now: Date) =>
  db.transaction('rw', db.days, db.meta, async () => {
    const running = await getRunning()
    if (running && !isStale(running, now))
      for (const range of finishNow(running, now)) {
        // 先帶入固定作息，跨到隔天時才不會少了睡覺
        await openDay(range.date, now)
        await fillRange(range.date, range, running.category)
      }
    await setRunning(category && startNow(category, now))
  })

/** 忘了切換時，由使用者補上結束時間 */
export const finishAt = (end: number) =>
  db.transaction('rw', db.days, db.meta, async () => {
    const running = await getRunning()
    if (running) await fillRange(running.date, { start: running.start, end }, running.category)
    await setRunning(null)
  })
