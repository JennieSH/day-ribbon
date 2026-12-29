import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { createBackup, isGoal, parseBackup, restoreBackup, type Backup } from '../data/backup'
import { toCsv } from '../data/csv'
import { getLastBackupAt, setLastBackupAt, updateGoals, updateSettings, type Settings } from '../data/db'
import { CATEGORY_IDS, GOAL_IDS, goalsOf, nameOf, type Category, type Goals, type Names } from '../domain/categories'
import { calendarDate } from '../domain/date'
import { DAY, hasOverlap, STEP, type Routine } from '../domain/segments'
import { language, LANGUAGES, t, type Language } from '../i18n'
import { setLanguage } from './language'
import { shareFile } from './share'
import { getTheme, setTheme, THEMES } from './theme'
import { TimeSelect } from './TimeSelect'
import { usePersistentStorage } from './usePersistentStorage'

export function SettingsPage({ settings }: { settings: Settings }) {
  const { names } = settings
  return (
    <>
      <header>
        <h1>{t.pages.settings}</h1>
      </header>

      <section>
        <h2>{t.routines}</h2>
        <p className="soft">{t.routinesHelp}</p>
        <Routines title={t.weekday} routines={settings.weekday} names={names} onChange={(weekday) => updateSettings({ weekday })} />
        <Routines title={t.weekend} routines={settings.weekend} names={names} onChange={(weekend) => updateSettings({ weekend })} />
      </section>

      <section>
        <h2>{t.weeklyGoals}</h2>
        <GoalList goals={settings.goals} names={names} />
      </section>

      <Appearance />
      <LanguagePicker />

      <section>
        <h2>{t.categoryNames}</h2>
        <ul className="names">
          {CATEGORY_IDS.map((id) => (
            <li key={id}>
              <span className={`swatch ${id}`} />
              {/* 輸入框記著預設名稱，換語言時要重來 */}
              <NameInput key={language} id={id} names={names} />
            </li>
          ))}
        </ul>
        <p className="soft">{t.namesHelp}</p>
      </section>

      {/* 換語言時清掉用舊語言寫的結果訊息 */}
      <BackupSection key={language} />
    </>
  )
}

function Appearance() {
  const [theme, setSelected] = useState(getTheme)
  return (
    <section>
      <h2>{t.appearance}</h2>
      <div className="views">
        {THEMES.map((key) => (
          <button
            key={key}
            aria-pressed={theme === key}
            onClick={() => {
              setTheme(key)
              setSelected(key)
            }}
          >
            {t.themes[key]}
          </button>
        ))}
      </div>
    </section>
  )
}

function LanguagePicker() {
  return (
    <section>
      <h2>{t.language}</h2>
      <div className="views">
        {(Object.keys(LANGUAGES) as Language[]).map((key) => (
          <button key={key} aria-pressed={language === key} onClick={() => setLanguage(key)}>
            {LANGUAGES[key]}
          </button>
        ))}
      </div>
    </section>
  )
}

type RoutinesProps = { title: string; routines: Routine[]; names: Names; onChange: (routines: Routine[]) => void }

function Routines({ title, routines, names, onChange }: RoutinesProps) {
  const update = (index: number, changes: Partial<Routine>) =>
    onChange(routines.map((r, i) => (i === index ? { ...r, ...changes } : r)))
  const add = () => {
    const start = (routines.at(-1)?.end ?? 0) % DAY
    onChange([...routines, { start, end: Math.min(start + 60, DAY), category: 'work' }])
  }

  return (
    <div className="routines">
      <h3>{title}</h3>
      {routines.map((r, i) => (
        <div key={i} className="routine">
          <select aria-label={t.routineCategory(title, i + 1)} value={r.category} onChange={(e) => update(i, { category: e.target.value as Category })}>
            {CATEGORY_IDS.map((id) => (
              <option key={id} value={id}>
                {nameOf(id, names)}
              </option>
            ))}
          </select>
          <TimeSelect
            label={t.routineStart(title, i + 1)}
            value={r.start}
            min={0}
            max={DAY - STEP}
            onChange={(start) => update(i, { start, ...(start === r.end && { end: start + STEP }) })}
          />
          <TimeSelect
            label={t.routineEnd(title, i + 1)}
            value={r.end}
            min={STEP}
            max={DAY}
            onChange={(end) => update(i, { end, ...(end === r.start && { start: end - STEP }) })}
          />
          <button className="quiet" aria-label={t.removeRoutine(title, i + 1)} onClick={() => onChange(routines.filter((_, j) => j !== i))}>
            {t.remove}
          </button>
        </div>
      ))}
      {routines.some((r) => r.end < r.start) && <p className="soft">{t.crossesMidnight}</p>}
      {hasOverlap(routines) && <p className="soft">{t.overlaps}</p>}
      <button onClick={add}>{t.addRoutine}</button>
    </div>
  )
}

function GoalList({ goals, names }: { goals: Goals; names: Names }) {
  const unused = GOAL_IDS.filter((id) => !(id in goals))
  const next = unused[0]
  // 換類別時留在原本的位置
  const replace = (from: Category, to: Category) =>
    updateGoals((latest) => Object.fromEntries(goalsOf(latest).map(([id, goal]) => [id === from ? to : id, goal])))
  const remove = (id: Category) => updateGoals(({ [id]: _, ...rest }) => rest)

  return (
    <>
      {goalsOf(goals).map(([id, goal]) => (
        <div key={id} className="goal-row">
          <select aria-label={t.goalCategory(nameOf(id, names))} value={id} onChange={(e) => replace(id, e.target.value as Category)}>
            {GOAL_IDS.filter((option) => option === id || unused.includes(option)).map((option) => (
              <option key={option} value={option}>
                {nameOf(option, names)}
              </option>
            ))}
          </select>
          <GoalInput id={id} value={goal} names={names} />
          <button className="quiet" aria-label={t.removeGoal(nameOf(id, names))} onClick={() => remove(id)}>
            {t.remove}
          </button>
        </div>
      ))}
      {next && <button onClick={() => updateGoals((latest) => ({ ...latest, [next]: latest[next] ?? 5 }))}>{t.addGoal}</button>}
    </>
  )
}

function GoalInput({ id, value, names }: { id: Category; value: number; names: Names }) {
  const [text, setText] = useState(String(value))
  const save = () => {
    const goal = Number(text)
    if (isGoal(goal)) void updateGoals((latest) => ({ ...latest, [id]: goal }))
    else setText(String(value))
  }
  return (
    <label className="check">
      <input
        className="goal-input"
        aria-label={t.goalHours(nameOf(id, names))}
        inputMode="numeric"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
      />
      {t.hoursUnit}
    </label>
  )
}

function NameInput({ id, names }: { id: Category; names: Names }) {
  const [text, setText] = useState(nameOf(id, names))
  const save = () => {
    const name = text.trim()
    const { [id]: _, ...rest } = names
    const custom = name !== '' && name !== nameOf(id)
    setText(name || nameOf(id))
    void updateSettings({ names: custom ? { ...rest, [id]: name } : rest })
  }
  return (
    <input
      aria-label={t.nameLabel(nameOf(id))}
      maxLength={t.nameMaxLength}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
    />
  )
}

const formatTime = (time?: number | null) =>
  time ? new Date(time).toLocaleString(t.locale, { dateStyle: 'medium', timeStyle: 'short' }) : t.never

function BackupSection() {
  const lastBackupAt = useLiveQuery(getLastBackupAt)
  // 先準備好內容，按下按鈕時才能立刻開分享選單
  const current = useLiveQuery(() => createBackup())
  const [incoming, setIncoming] = useState<Backup>()
  const [message, setMessage] = useState('')
  const storage = usePersistentStorage()

  const attempt = async (action: () => Promise<string>) => {
    try {
      setMessage(await action())
    } catch (e) {
      setMessage(t.failed(e instanceof Error ? e.message : String(e)))
    }
  }

  const backup = () =>
    attempt(async () => {
      const exportedAt = Date.now()
      // 分享選單不一定接受 .json，所以用 .txt
      const file = new File([JSON.stringify({ ...current, exportedAt })], `day-ribbon-backup-${calendarDate(new Date())}.txt`, {
        type: 'text/plain',
      })
      if (!(await shareFile(file))) return t.backupCancelled
      await setLastBackupAt(exportedAt)
      return t.backupSent
    })

  const exportCsv = () =>
    attempt(async () => {
      const file = new File([toCsv(current!.days, current!.settings.names)], `day-ribbon-${calendarDate(new Date())}.csv`, { type: 'text/csv' })
      return (await shareFile(file)) ? t.exported : t.exportCancelled
    })

  const describe = (b: Backup) => {
    const dates = b.days.map((d) => d.date).sort()
    return dates.length ? t.dataSummary(dates.length, dates[0]!, dates.at(-1)!) : t.noRecords
  }

  return (
    <section>
      <h2>{t.backupTitle}</h2>
      <p>
        {t.backupWarning.before}
        <strong>{t.backupWarning.strong}</strong>
        {t.backupWarning.after}
      </p>
      <p className="soft">{t.lastBackup(formatTime(lastBackupAt))}</p>
      <button className="primary wide" disabled={!current} onClick={backup}>
        {t.backup}
      </button>
      <label className="file">
        {t.restoreFrom}
        <input
          type="file"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            setIncoming(undefined)
            if (file)
              void attempt(async () => {
                setIncoming(parseBackup(await file.text()))
                return ''
              })
          }}
        />
      </label>
      {incoming && current && (
        <div className="notice">
          <p>{t.restoreWarning}</p>
          <p>{t.currentData(describe(current))}</p>
          <p>{t.backupData(describe(incoming), formatTime(incoming.exportedAt))}</p>
          <div className="row">
            <button
              className="primary"
              onClick={() =>
                attempt(async () => {
                  await restoreBackup(incoming)
                  setIncoming(undefined)
                  return t.restored
                })
              }
            >
              {t.replace}
            </button>
            <button onClick={() => setIncoming(undefined)}>{t.cancel}</button>
          </div>
        </div>
      )}
      <button className="wide" disabled={!current?.days.length} onClick={exportCsv}>
        {t.exportCsv}
      </button>
      <p className="soft">{t.exportHelp}</p>
      <p role="status">{message}</p>
      <p className="soft">{storage.persisted ? t.persisted : t.notPersisted}</p>
      {storage.persisted === false && <button onClick={storage.request}>{t.requestPersistence}</button>}
    </section>
  )
}
