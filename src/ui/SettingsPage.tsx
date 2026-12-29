import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { backupFileName, clearAllData, createBackup, isGoal, parseBackup, restoreBackup, type Backup } from '../data/backup'
import { toCsv } from '../data/csv'
import { getLastBackupAt, setLastBackupAt, updateGoals, updateSettings, type Settings } from '../data/db'
import { CATEGORY_IDS, GOAL_IDS, goalsOf, nameOf, type Category, type Goals, type Names } from '../domain/categories'
import { calendarDate } from '../domain/date'
import { DAY, hasOverlap, STEP, type Routine } from '../domain/segments'
import { language, LANGUAGES, t, type Language } from '../i18n'
import { setLanguage } from './language'
import { DeleteButton } from './DeleteButton'
import { Select } from './Select'
import { shareFile } from './share'
import { getTheme, setTheme, THEMES } from './theme'
import { TimeSelect } from './TimeSelect'
import { usePersisted } from './usePersistentStorage'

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

const categoryOptions = (ids: readonly Category[], names: Names) => ids.map((id) => ({ value: id, label: nameOf(id, names), swatch: id }))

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
          <Select
            label={t.routineCategory(title, i + 1)}
            value={r.category}
            options={categoryOptions(CATEGORY_IDS, names)}
            onChange={(category) => update(i, { category })}
          />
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
          <DeleteButton label={t.removeRoutine(title, i + 1)} onClick={() => onChange(routines.filter((_, j) => j !== i))} />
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
          <Select
            label={t.goalCategory(nameOf(id, names))}
            value={id}
            options={categoryOptions(GOAL_IDS.filter((option) => option === id || unused.includes(option)), names)}
            onChange={(to) => replace(id, to)}
          />
          <GoalInput id={id} value={goal} names={names} />
          <DeleteButton label={t.removeGoal(nameOf(id, names))} onClick={() => remove(id)} />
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

type Area = 'backup' | 'export' | 'clear'

function BackupSection() {
  const lastBackupAt = useLiveQuery(getLastBackupAt)
  // 先準備好內容，按下按鈕時才能立刻開分享選單
  const current = useLiveQuery(() => createBackup())
  const [incoming, setIncoming] = useState<Backup>()
  const clearDialog = useRef<HTMLDialogElement>(null)
  // 結果顯示在按下按鈕的那一區，才不會落在畫面外
  const [message, setMessage] = useState<{ area: Area; text: string }>()
  const persisted = usePersisted()

  const attempt = async (action: () => Promise<string>, area: Area = 'backup') => {
    try {
      setMessage({ area, text: await action() })
    } catch (e) {
      setMessage({ area, text: t.failed(e instanceof Error ? e.message : String(e)) })
    }
  }
  const status = (area: Area) => <p role="status">{message?.area === area && message.text}</p>

  const backup = (area: Area) =>
    attempt(async () => {
      const now = new Date()
      const exportedAt = now.getTime()
      const file = new File([JSON.stringify({ ...current, exportedAt })], backupFileName(now), { type: 'text/plain' })
      const result = await shareFile(file)
      if (result === 'cancelled') return t.backupCancelled
      await setLastBackupAt(exportedAt)
      // 下載時瀏覽器自己會顯示，也無法得知是否取消，所以不顯示結果
      return result === 'downloaded' ? '' : t.backupSent
    }, area)

  const exportCsv = () =>
    attempt(async () => {
      const file = new File([toCsv(current!.days, current!.settings.names)], `day-ribbon-${calendarDate(new Date())}.csv`, { type: 'text/csv' })
      return { shared: t.exported, cancelled: t.exportCancelled, downloaded: '' }[await shareFile(file)]
    }, 'export')

  const describe = (b: Backup) => {
    // 換成不斷行的連字號，日期才不會拆成兩行
    const dates = b.days.map((d) => d.date.replaceAll('-', '\u2011')).sort()
    return dates.length ? t.dataSummary(dates.length, dates[0]!, dates.at(-1)!) : t.noRecords
  }

  return (
    <section>
      <h2>{t.backupTitle}</h2>
      <p>
        {t.backupWarning.before}
        <strong>{t.backupWarning.strong}</strong>
      </p>

      <div className="data-group">
        <div className="data-text">
          <h3>{t.backup}</h3>
          <p className="soft">{t.lastBackup(formatTime(lastBackupAt))}</p>
        </div>
        <div className="data-actions">
          <button className="primary" disabled={!current} onClick={() => backup('backup')}>
            {t.backupNow}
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
        </div>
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
        {status('backup')}
      </div>

      <div className="data-group">
        <h3>{t.persistence}</h3>
        <p className="soft">{persisted ? t.persisted : t.notPersisted}</p>
      </div>

      <div className="data-group">
        <div className="data-row">
          <div className="data-text">
            <h3>{t.exportCsv}</h3>
            <p className="soft">{t.exportHelp}</p>
          </div>
          <button disabled={!current?.days.length} onClick={exportCsv}>
            {t.exportNow}
          </button>
        </div>
        {status('export')}
      </div>

      <div className="data-group data-row">
        <div className="data-text">
          <h3>{t.clearData}</h3>
          <p className="soft">{t.clearHelp}</p>
        </div>
        <button
          disabled={!current}
          onClick={() => {
            setMessage(undefined)
            clearDialog.current?.showModal()
          }}
        >
          {t.clearStart}
        </button>
      </div>

      <dialog ref={clearDialog} aria-labelledby="clear-title">
        <h2 id="clear-title">{t.clearData}</h2>
        {current && (
          <ul>
            {t.clearWarning(describe(current)).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
        <p className="soft">{t.lastBackup(formatTime(lastBackupAt))}</p>
        <div className="dialog-actions">
          <button className="primary" onClick={() => backup('clear')}>
            {t.clearBackupFirst}
          </button>
          <button
            className="danger"
            onClick={() =>
              attempt(async () => {
                await clearAllData()
                // 重新載入，畫面和外觀、語言才會一起回到初始狀態
                location.reload()
                return ''
              }, 'clear')
            }
          >
            {t.clearConfirm}
          </button>
          <button className="quiet" onClick={() => clearDialog.current?.close()}>
            {t.cancel}
          </button>
        </div>
        {status('clear')}
      </dialog>
    </section>
  )
}
