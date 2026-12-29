import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { applyTemplate, fillRange, openDay, replaceSegment } from '../data/days'
import { db, getLastBackupAt, getReminderClosedAt, setReminderClosedAt, setRunning } from '../data/db'
import { finishAt, switchTo } from '../data/running'
import { BACKUP_EVERY, isBackupDue } from '../domain/backupReminder'
import { nameOf, type Names } from '../domain/categories'
import { addDays, calendarDate, elapsedMinutes, homeDate, shortDate, weekdayName, type DateKey } from '../domain/date'
import { isStale, showRunning, type Running } from '../domain/running'
import { blankMinutes, DAY, hours, openGaps, totals, roundUp, withGaps, type Range, type Segment } from '../domain/segments'
import { t } from '../i18n'
import { EditPanel } from './EditPanel'
import { FillPanel } from './FillPanel'
import { Legend } from './Legend'
import { NowBar, NowPicker } from './NowPanel'
import { Modal } from './Modal'
import { Ring } from './Ring'
import { useSwipe } from './useSwipe'

type Props = {
  date: DateKey
  now: Date
  names: Names
  running: Running | null
  onDate: (date: DateKey) => void
  onBackup: () => void
}

export function DayPage({ date, now, names, running, onDate, onBackup }: Props) {
  const [ready, setReady] = useState(false)
  const [editing, setEditing] = useState<Segment | null>(null)
  const [skipped, setSkipped] = useState<number[]>([])
  const [choosing, setChoosing] = useState(false)
  const [replay, setReplay] = useState(0)

  const home = homeDate(now)
  const yesterday = addDays(home, -1)
  const canGoNext = date < calendarDate(now)
  const goPrevious = () => onDate(addDays(date, -1))
  const goNext = () => {
    if (canGoNext) onDate(addDays(date, 1))
  }
  const swipe = useSwipe(goNext, goPrevious)
  const data = useLiveQuery(async () => {
    const [day, previous, first, lastBackupAt, closedAt] = await Promise.all([
      db.days.get(date),
      db.days.get(yesterday),
      db.days.orderBy('date').first(),
      getLastBackupAt(),
      getReminderClosedAt(),
    ])
    return { day, previous, first, lastBackupAt, closedAt }
  }, [date, yesterday])

  useEffect(() => {
    void openDay(date, now).finally(() => setReady(true))
    // 只在換日期時帶入範本，不用每分鐘重跑
  }, [date])

  if (!data || !ready) return null

  const { day, previous, first, lastBackupAt, closedAt } = data
  const live = (segments: Segment[]) => showRunning(segments, date, running, now)
  const segments = live(day?.segments ?? [])
  const elapsed = elapsedMinutes(date, now)
  const minutes = totals(segments)
  const gap = openGaps(segments, elapsed).find((g) => !skipped.includes(g.start))

  // 昨天沒打開過也算有空白，但開始使用以前的日子不算
  const missedYesterday = date === home && first && first.date <= yesterday ? blankMinutes(previous?.segments ?? [], 1440) : 0
  const backupDue = date === home && isBackupDue({ now: now.getTime(), today: home, firstDate: first?.date, lastBackupAt, closedAt })

  const save = async (change: Promise<Segment[]>) => {
    const next = await change
    setEditing(null)
    // 補完最後一段空白才重播
    if (gap && openGaps(live(next), elapsed).length === 0) setReplay((n) => n + 1)
  }
  const forgotten = date === home && running && isStale(running, now) ? running : null
  const select = (slot: Range & { category: Segment['category'] | null }) => {
    // 正在做的那段還沒存檔，不能修改
    const saved = day?.segments.some((s) => s.start === slot.start && s.end === slot.end && s.category === slot.category)
    if (slot.category && !saved) return
    if (slot.category) {
      // 面板會蓋住下半部，先捲到最上面才看得到圓環
      scrollTo({ top: 0, behavior: 'smooth' })
      return setEditing({ ...slot, category: slot.category })
    }
    // 點空白就從那一段開始補，前面的先跳過
    setSkipped(openGaps(segments, elapsed).map((g) => g.start).filter((start) => start < slot.start))
  }

  return (
    <div className="page" {...swipe}>
      <header>
        <button className="arrow" aria-label={t.previousDay} onClick={goPrevious}>
          ‹
        </button>
        <h1>{t.dayTitle(shortDate(date), weekdayName(date))}</h1>
        <button className="arrow" aria-label={t.nextDay} disabled={!canGoNext} onClick={goNext}>
          ›
        </button>
      </header>

      <Ring slots={withGaps(segments)} elapsed={elapsed} names={names} selected={editing} replay={replay} onSelect={select}>
        <p className="soft">{nameOf('scroll', names)}</p>
        <p className="number">{hours(minutes.scroll)}</p>
        <p className="soft">{t.hoursUnit}</p>
      </Ring>

      {!day && (
        <button className="wide" onClick={() => applyTemplate(date)}>
          {t.applyRoutine}
        </button>
      )}
      {date === home && !forgotten && (
        <NowBar running={running} names={names} onChoose={() => setChoosing(true)} onStop={() => switchTo(null, new Date())} />
      )}
      {forgotten ? (
        <FillPanel
          gap={{ start: forgotten.start, end: roundUp(elapsedMinutes(forgotten.date, now)) }}
          elapsed={DAY}
          names={names}
          preset={forgotten.category}
          onFill={({ end }) => finishAt(end)}
          onSkip={() => setRunning(null)}
        />
      ) : (
        gap && (
          <FillPanel
            key={gap.start}
            gap={gap}
            elapsed={elapsed}
            names={names}
            onFill={(range, category) => save(fillRange(date, range, category))}
            onSkip={() => setSkipped([...skipped, gap.start])}
          />
        )
      )}
      {missedYesterday > 0 && (
        <button className="wide" onClick={() => onDate(yesterday)}>
          {t.fillYesterday(hours(missedYesterday))}
        </button>
      )}
      <Legend minutes={minutes} blank={blankMinutes(segments, elapsed)} names={names} />
      {backupDue && (
        <div className="notice reminder">
          <p>{t.backupDue(BACKUP_EVERY)}</p>
          <button onClick={onBackup}>{t.goBackup}</button>
          <button className="quiet" aria-label={t.closeReminder} onClick={() => setReminderClosedAt(Date.now())}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5 5l10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
      )}

      {choosing && (
        <Modal sheet label={t.startNowTitle} onClose={() => setChoosing(false)}>
          <NowPicker
            running={running}
            names={names}
            onPick={(category) => {
              setChoosing(false)
              // 選到正在做的事，就繼續做
              if (category !== running?.category) void switchTo(category, new Date())
            }}
            onCancel={() => setChoosing(false)}
          />
        </Modal>
      )}
      {editing && (
        <Modal sheet label={t.editTitle} onClose={() => setEditing(null)}>
          <EditPanel
            segment={editing}
            names={names}
            onSave={(to) => save(replaceSegment(date, editing, to))}
            onClear={() => save(fillRange(date, editing, null))}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  )
}
