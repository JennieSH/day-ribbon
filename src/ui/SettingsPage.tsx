import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { createBackup, isGoal, parseBackup, restoreBackup, type Backup } from '../data/backup'
import { toCsv } from '../data/csv'
import { getLastBackupAt, setLastBackupAt, updateGoals, updateSettings, type Settings } from '../data/db'
import { CATEGORIES, CATEGORY_IDS, GOAL_IDS, goalsOf, nameOf, type Category, type Goals, type Names } from '../domain/categories'
import { calendarDate } from '../domain/date'
import { DAY, hasOverlap, STEP, type Routine } from '../domain/segments'
import { shareFile } from './share'
import { getTheme, setTheme, THEMES, type Theme } from './theme'
import { TimeSelect } from './TimeSelect'
import { usePersistentStorage } from './usePersistentStorage'

export function SettingsPage({ settings }: { settings: Settings }) {
  const { names } = settings
  return (
    <>
      <header>
        <h1>設定</h1>
      </header>

      <section>
        <h2>固定作息</h2>
        <p className="soft">每天自動帶入。修改後，今天若還沒記錄過也會更新，更早的紀錄不變。</p>
        <Routines title="平日" routines={settings.weekday} names={names} onChange={(weekday) => updateSettings({ weekday })} />
        <Routines title="週末" routines={settings.weekend} names={names} onChange={(weekend) => updateSettings({ weekend })} />
      </section>

      <section>
        <h2>每週目標</h2>
        <GoalList goals={settings.goals} names={names} />
      </section>

      <Appearance />

      <section>
        <h2>類別名稱</h2>
        <ul className="names">
          {CATEGORY_IDS.map((id) => (
            <li key={id}>
              <span className={`swatch ${id}`} />
              <NameInput id={id} names={names} />
            </li>
          ))}
        </ul>
        <p className="soft">清空就會恢復原本的名稱。</p>
      </section>

      <BackupSection />
    </>
  )
}

function Appearance() {
  const [theme, setSelected] = useState(getTheme)
  return (
    <section>
      <h2>外觀</h2>
      <div className="views">
        {(Object.keys(THEMES) as Theme[]).map((key) => (
          <button
            key={key}
            aria-pressed={theme === key}
            onClick={() => {
              setTheme(key)
              setSelected(key)
            }}
          >
            {THEMES[key]}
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
          <select aria-label={`${title}第 ${i + 1} 段類別`} value={r.category} onChange={(e) => update(i, { category: e.target.value as Category })}>
            {CATEGORY_IDS.map((id) => (
              <option key={id} value={id}>
                {nameOf(id, names)}
              </option>
            ))}
          </select>
          <TimeSelect
            label={`${title}第 ${i + 1} 段開始`}
            value={r.start}
            min={0}
            max={DAY - STEP}
            onChange={(start) => update(i, { start, ...(start === r.end && { end: start + STEP }) })}
          />
          <TimeSelect
            label={`${title}第 ${i + 1} 段結束`}
            value={r.end}
            min={STEP}
            max={DAY}
            onChange={(end) => update(i, { end, ...(end === r.start && { start: end - STEP }) })}
          />
          <button className="quiet" aria-label={`刪除${title}第 ${i + 1} 段`} onClick={() => onChange(routines.filter((_, j) => j !== i))}>
            刪除
          </button>
        </div>
      ))}
      {routines.some((r) => r.end < r.start) && <p className="soft">結束早於開始的，會算成跨過午夜。</p>}
      {hasOverlap(routines) && <p className="soft">有時間重疊，下面的會蓋過上面的。</p>}
      <button onClick={add}>新增一段</button>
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
          <select aria-label={`${nameOf(id, names)}目標的類別`} value={id} onChange={(e) => replace(id, e.target.value as Category)}>
            {GOAL_IDS.filter((option) => option === id || unused.includes(option)).map((option) => (
              <option key={option} value={option}>
                {nameOf(option, names)}
              </option>
            ))}
          </select>
          <GoalInput id={id} value={goal} names={names} />
          <button className="quiet" aria-label={`刪除${nameOf(id, names)}目標`} onClick={() => remove(id)}>
            刪除
          </button>
        </div>
      ))}
      {next && <button onClick={() => updateGoals((latest) => ({ ...latest, [next]: latest[next] ?? 5 }))}>新增目標</button>}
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
        aria-label={`${nameOf(id, names)}每週目標時數`}
        inputMode="numeric"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
      />
      小時
    </label>
  )
}

function NameInput({ id, names }: { id: Category; names: Names }) {
  const [text, setText] = useState(nameOf(id, names))
  const save = () => {
    const name = text.trim()
    const { [id]: _, ...rest } = names
    const custom = name !== '' && name !== CATEGORIES[id].name
    setText(name || CATEGORIES[id].name)
    void updateSettings({ names: custom ? { ...rest, [id]: name } : rest })
  }
  return <input aria-label={`${CATEGORIES[id].name}的名稱`} maxLength={8} value={text} onChange={(e) => setText(e.target.value)} onBlur={save} />
}

const formatTime = (time?: number | null) =>
  time ? new Date(time).toLocaleString('zh-TW', { dateStyle: 'medium', timeStyle: 'short' }) : '從來沒有'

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
      setMessage(`失敗：${e instanceof Error ? e.message : e}`)
    }
  }

  const backup = () =>
    attempt(async () => {
      const exportedAt = Date.now()
      // 分享選單不一定接受 .json，所以用 .txt
      const file = new File([JSON.stringify({ ...current, exportedAt })], `day-ribbon-backup-${calendarDate(new Date())}.txt`, {
        type: 'text/plain',
      })
      if (!(await shareFile(file))) return '已取消，沒有備份。'
      await setLastBackupAt(exportedAt)
      return '已送出。請到「檔案」確認有存到。'
    })

  const exportCsv = () =>
    attempt(async () => {
      const file = new File([toCsv(current!.days, current!.settings.names)], `day-ribbon-${calendarDate(new Date())}.csv`, { type: 'text/csv' })
      return (await shareFile(file)) ? '已匯出。' : '已取消，沒有匯出。'
    })

  const describe = (b: Backup) => {
    const dates = b.days.map((d) => d.date).sort()
    return dates.length ? `${dates.length} 天，${dates[0]} 到 ${dates.at(-1)}` : '沒有紀錄'
  }

  return (
    <section>
      <h2>備份與匯出</h2>
      <p>
        資料只存在這支手機。<strong>從主畫面移除 App 或換手機，資料就會消失</strong>，只能靠備份還原。
      </p>
      <p className="soft">上次備份：{formatTime(lastBackupAt)}</p>
      <button className="primary wide" disabled={!current} onClick={backup}>
        備份
      </button>
      <label className="file">
        從備份檔還原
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
          <p>還原會完全取代目前的紀錄和設定，無法復原。</p>
          <p>目前：{describe(current)}</p>
          <p>
            備份檔：{describe(incoming)}（{formatTime(incoming.exportedAt)}）
          </p>
          <div className="row">
            <button
              className="primary"
              onClick={() =>
                attempt(async () => {
                  await restoreBackup(incoming)
                  setIncoming(undefined)
                  return '已還原。'
                })
              }
            >
              用備份檔取代
            </button>
            <button onClick={() => setIncoming(undefined)}>取消</button>
          </div>
        </div>
      )}
      <button className="wide" disabled={!current?.days.length} onClick={exportCsv}>
        匯出 CSV
      </button>
      <p className="soft">給 Google Sheet 或 Excel 分析用，不能用來還原。</p>
      <p role="status">{message}</p>
      <p className="soft">持久儲存：{storage.persisted ? '已允許，系統不會自動清掉資料' : '未允許，手機空間不足時資料可能被清掉'}</p>
      {storage.persisted === false && <button onClick={storage.request}>申請持久儲存</button>}
    </section>
  )
}
