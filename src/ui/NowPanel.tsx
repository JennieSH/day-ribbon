import { nameOf, type Category, type Names } from '../domain/categories'
import type { Running } from '../domain/running'
import { clock } from '../domain/segments'
import { t } from '../i18n'
import { CategoryGrid } from './CategoryGrid'

type BarProps = { running: Running | null; names: Names; onChoose: () => void; onStop: () => void }

/** 單日頁的主要操作，所以用主按鈕 */
export function NowBar({ running, names, onChoose, onStop }: BarProps) {
  if (!running)
    return (
      <button className="primary wide now" onClick={onChoose}>
        {t.startNow}
      </button>
    )
  return (
    <div className="now running">
      <span className={`swatch ${running.category}`} />
      <span>{t.runningSince(nameOf(running.category, names), clock(running.start))}</span>
      <button onClick={onChoose}>{t.switch}</button>
      <button className="quiet" onClick={onStop}>
        {t.stop}
      </button>
    </div>
  )
}

type PickerProps = { running: Running | null; names: Names; onPick: (category: Category) => void; onCancel: () => void }

/** 點一下就開始，前一件事自動結束 */
export function NowPicker({ running, names, onPick, onCancel }: PickerProps) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{t.startNowTitle}</h2>
        <button className="quiet" onClick={onCancel}>
          {t.cancel}
        </button>
      </div>
      <CategoryGrid names={names} value={running?.category} onPick={onPick} />
    </section>
  )
}
