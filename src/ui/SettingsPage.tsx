import { useState } from 'react'
import { isGoal } from '../data/backup'
import { updateGoals, updateSettings, type Settings } from '../data/db'
import { CATEGORY_IDS, GOAL_IDS, goalsOf, nameOf, type Category, type Goals, type Names } from '../domain/categories'
import { DAY, hasOverlap, STEP, type Routine } from '../domain/segments'
import { language, LANGUAGES, t, type Language } from '../i18n'
import { BackupSection } from './BackupSection'
import { DeleteButton } from './DeleteButton'
import { setLanguage } from './language'
import { Select } from './Select'
import { getTheme, setTheme, THEMES } from './theme'
import { TimeSelect } from './TimeSelect'

/** 內容較長的設定各自一頁，null 是設定的第一頁 */
const VIEWS = ['routines', 'weeklyGoals', 'categoryNames'] as const
export type SettingsView = (typeof VIEWS)[number]

type Props = { settings: Settings; view: SettingsView | null; onView: (view: SettingsView | null) => void }

export function SettingsPage({ settings, view, onView }: Props) {
  if (view)
    return (
      <div className="subpage" key={view}>
        <header>
          <button className="arrow" aria-label={t.back} onClick={() => onView(null)}>
            ‹
          </button>
          <h1>{t[view]}</h1>
          <span className="arrow" />
        </header>
        <Editor view={view} settings={settings} />
      </div>
    )

  return (
    <>
      <header className="title">
        <h1>{t.pages.settings}</h1>
      </header>

      <section>
        <h2>{t.routinesAndGoals}</h2>
        <div className="card">
          {VIEWS.map((key) => (
            <button key={key} className="link" onClick={() => onView(key)}>
              {t[key]}
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{t.appearanceAndLanguage}</h2>
        <div className="card">
          <Appearance />
          <LanguagePicker />
        </div>
      </section>

      {/* 換語言時清掉用舊語言寫的結果訊息 */}
      <BackupSection key={language} />
    </>
  )
}

function Editor({ view, settings }: { view: SettingsView; settings: Settings }) {
  const { names } = settings
  if (view === 'routines')
    return (
      <section>
        <p className="soft">{t.routinesHelp}</p>
        <Routines title={t.weekday} routines={settings.weekday} names={names} onChange={(weekday) => updateSettings({ weekday })} />
        <Routines title={t.weekend} routines={settings.weekend} names={names} onChange={(weekend) => updateSettings({ weekend })} />
      </section>
    )
  if (view === 'weeklyGoals')
    return (
      <section className="card padded">
        <GoalList goals={settings.goals} names={names} />
      </section>
    )
  return (
    <section>
      <ul className="card names">
        {CATEGORY_IDS.map((id) => (
          <li key={id}>
            <span className={`swatch ${id}`} />
            <NameInput id={id} names={names} />
          </li>
        ))}
      </ul>
      <p className="soft note">{t.namesHelp}</p>
    </section>
  )
}

function Appearance() {
  const [theme, setSelected] = useState(getTheme)
  return (
    <div className="setting">
      <h3>{t.appearance}</h3>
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
    </div>
  )
}

function LanguagePicker() {
  return (
    <div className="setting">
      <h3>{t.language}</h3>
      <div className="views">
        {(Object.keys(LANGUAGES) as Language[]).map((key) => (
          <button key={key} aria-pressed={language === key} onClick={() => setLanguage(key)}>
            {LANGUAGES[key]}
          </button>
        ))}
      </div>
    </div>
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
    <div className="card padded routines">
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
