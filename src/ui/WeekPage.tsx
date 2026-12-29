import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Settings } from '../data/db'
import { goalsOf, nameOf } from '../domain/categories'
import { compareWeeks } from '../domain/compare'
import { addDays, calendarDate, elapsedMinutes, homeDate, shortDate, weekdayName, weekOf, type DateKey } from '../domain/date'
import { showRunning, type Running } from '../domain/running'
import { blankMinutes, DAY, hours, totals, withGaps, workdays, type Segment } from '../domain/segments'
import { t } from '../i18n'
import { Legend } from './Legend'
import { useSwipe } from './useSwipe'

const percent = (minutes: number) => `${(minutes / DAY) * 100}%`

function Band({ segments, elapsed }: { segments: Segment[]; elapsed: number }) {
  return (
    <span className="band">
      {withGaps(segments).map(({ start, end, category }) => {
        const to = category ? end : Math.min(end, elapsed)
        if (to <= start) return null
        return (
          <span
            key={start}
            className={`piece ${category ?? 'blank'}`}
            style={{ left: `calc(${percent(start)} + 1px)`, width: `calc(${percent(to - start)} - 2px)` }}
          />
        )
      })}
    </span>
  )
}

type Props = {
  date: DateKey
  now: Date
  settings: Settings
  running: Running | null
  onDate: (date: DateKey) => void
  onOpenDay: (date: DateKey) => void
}

export function WeekPage({ date, now, settings, running, onDate, onOpenDay }: Props) {
  const { names, goals } = settings
  const week = weekOf(date)
  const [monday, sunday] = [week[0]!, week[6]!]
  const canGoNext = addDays(monday, 7) <= homeDate(now)
  const goPrevious = () => onDate(addDays(date, -7))
  const goNext = () => {
    const next = addDays(date, 7)
    if (canGoNext) onDate(next > homeDate(now) ? homeDate(now) : next)
  }
  const swipe = useSwipe(goNext, goPrevious)
  const days = useLiveQuery(() => db.days.where('date').between(addDays(monday, -7), sunday, true, true).toArray(), [monday, sunday])
  if (!days) return null

  const today = calendarDate(now)
  const isThisWeek = week.includes(homeDate(now))
  const segmentsOf = (key: DateKey) => showRunning(days.find((d) => d.date === key)?.segments ?? [], key, running, now)
  const minutes = totals(week.flatMap(segmentsOf))
  const blank = week.reduce((sum, key) => sum + blankMinutes(segmentsOf(key), elapsedMinutes(key, now)), 0)
  const scrollDays = workdays(minutes.scroll)
  const change = compareWeeks(
    week.map((key) => ({ segments: segmentsOf(key), elapsed: elapsedMinutes(key, now) })),
    week.map((key) => segmentsOf(addDays(key, -7))),
    'scroll',
  )

  return (
    <div className="page" {...swipe}>
      <header>
        <button className="arrow" aria-label={t.previousWeek} onClick={goPrevious}>
          ‹
        </button>
        <h2>{t.dateRange(shortDate(monday), shortDate(sunday))}</h2>
        <button className="arrow" aria-label={t.nextWeek} disabled={!canGoNext} onClick={goNext}>
          ›
        </button>
      </header>

      <div className="hero">
        <p className="soft">{t.weekScroll(nameOf('scroll', names), isThisWeek)}</p>
        <p className="number">
          {hours(minutes.scroll)}
          <span className="unit">{t.hoursUnit}</span>
        </p>
        {scrollDays && <p className="soft">{t.workdays(scrollDays)}</p>}
        {change !== null && (
          <p className="soft">
            {t.weekChange(change === 0 ? 'same' : change > 0 ? 'more' : 'less', hours(Math.abs(change)), isThisWeek)}
          </p>
        )}
      </div>

      <div className="week" key={monday}>
        {week.map((key) => {
          const segments = segmentsOf(key)
          return (
            <button
              key={key}
              className="day"
              disabled={key > today}
              aria-current={key === today ? 'date' : undefined}
              aria-label={`${t.dayTitle(shortDate(key), weekdayName(key))}, ${nameOf('scroll', names)} ${t.hourCount(hours(totals(segments).scroll))}`}
              onClick={() => onOpenDay(key)}
            >
              <span>{weekdayName(key)}</span>
              <Band segments={segments} elapsed={elapsedMinutes(key, now)} />
            </button>
          )
        })}
        <div className="axis" aria-hidden="true">
          {[0, 6, 12, 18, 24].map((hour) => (
            <span key={hour} style={{ left: percent(hour * 60) }}>
              {hour}
            </span>
          ))}
        </div>
      </div>

      {goalsOf(goals).map(([id, goal]) => (
        <div key={id} className="goal">
          <p>
            <span>{nameOf(id, names)}</span>
            <span>{t.goalProgress(hours(minutes[id]), goal)}</span>
          </p>
          <progress
            aria-label={t.weeklyGoalOf(nameOf(id, names))}
            style={{ color: `var(--${id})` }}
            value={Math.min(minutes[id], goal * 60)}
            max={goal * 60}
          />
        </div>
      ))}
      <Legend minutes={minutes} blank={blank} names={names} />
    </div>
  )
}
