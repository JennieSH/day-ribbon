import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { db } from '../data/db'
import { CATEGORY_IDS, nameOf, type Category, type Names } from '../domain/categories'
import { addDays, elapsedMinutes, homeDate, shortDate, type DateKey } from '../domain/date'
import { showRunning, type Running } from '../domain/running'
import { hours, totals } from '../domain/segments'
import { t } from '../i18n'
import { drawHistory, historyHeight, rowAt, rowHeight, type HistoryDay } from './historyCanvas'
import { THEME_CHANGE } from './theme'

type Props = { now: Date; names: Names; running: Running | null; onOpenDay: (date: DateKey) => void }

export function HistoryPage({ now, names, running, onOpenDay }: Props) {
  const records = useLiveQuery(() => db.days.orderBy('date').toArray())
  const [focus, setFocus] = useState<Category | null>(null)

  const days = useMemo(() => {
    if (!records?.length) return []
    const byDate = new Map(records.map((r) => [r.date, r.segments]))
    const last = records.at(-1)!.date > homeDate(now) ? records.at(-1)!.date : homeDate(now)
    const result: HistoryDay[] = []
    for (let date = records[0]!.date; date <= last; date = addDays(date, 1))
      result.push({ date, segments: showRunning(byDate.get(date) ?? [], date, running, now), elapsed: elapsedMinutes(date, now) })
    return result
  }, [records, running, now])

  if (!records) return null
  if (days.length === 0)
    return <p>{t.historyEmpty}</p>

  const minutes = totals(days.flatMap((d) => d.segments))
  return (
    <>
      <header>
        <h2>{t.dateRange(shortDate(days[0]!.date), shortDate(days.at(-1)!.date))}</h2>
        <span className="soft">{t.dayCount(days.length)}</span>
      </header>
      <Chart days={days} focus={focus} onOpenDay={onOpenDay} />
      <ul className="legend focusable" aria-label={t.focusLegend}>
        {CATEGORY_IDS.filter((id) => minutes[id] > 0).map((id) => (
          <li key={id}>
            <button aria-pressed={focus === id} onClick={() => setFocus(focus === id ? null : id)}>
              <span className={`swatch ${id}`} />
              <span className="name">{nameOf(id, names)}</span>
              <b>{hours(minutes[id])}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function Chart({ days, focus, onOpenDay }: { days: HistoryDay[]; focus: Category | null; onOpenDay: (date: DateKey) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  // 扣掉標題、圖例和導覽列。點圖例時要同時看得到色帶的變化
  const row = rowHeight(days.length, Math.max(280, innerHeight - 390))
  const height = historyHeight(days.length, row)

  useEffect(() => {
    const canvas = ref.current!
    const draw = () => {
      const width = canvas.clientWidth
      canvas.width = width * devicePixelRatio
      canvas.height = height * devicePixelRatio
      const ctx = canvas.getContext('2d')!
      ctx.scale(devicePixelRatio, devicePixelRatio)
      drawHistory(ctx, days, { width, row, focus })
    }
    draw()
    addEventListener(THEME_CHANGE, draw)
    addEventListener('resize', draw)
    return () => {
      removeEventListener(THEME_CHANGE, draw)
      removeEventListener('resize', draw)
    }
  }, [days, focus, row, height])

  return (
    <canvas
      ref={ref}
      className="history"
      style={{ height }}
      role="img"
      aria-label={t.historyLabel(days.length)}
      onClick={(e) => {
        const index = rowAt(e.clientY - e.currentTarget.getBoundingClientRect().top, days.length, row)
        if (index !== null) onOpenDay(days[index]!.date)
      }}
    />
  )
}
