import { nameOf, type Category, type Names } from '../domain/categories'
import type { Running } from '../domain/running'
import { clock } from '../domain/segments'
import { CategoryGrid } from './CategoryGrid'

type BarProps = { running: Running | null; names: Names; onChoose: () => void; onStop: () => void }

/** 平常只有一個素色按鈕，不和補空白的類別搶畫面 */
export function NowBar({ running, names, onChoose, onStop }: BarProps) {
  if (!running)
    return (
      <button className="wide now" onClick={onChoose}>
        現在開始…
      </button>
    )
  return (
    <div className="now running">
      <span className={`swatch ${running.category}`} />
      <span>
        {nameOf(running.category, names)}，{clock(running.start)} 開始
      </span>
      <button onClick={onChoose}>切換</button>
      <button className="quiet" onClick={onStop}>
        結束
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
        <h2>現在開始做什麼？</h2>
        <button className="quiet" onClick={onCancel}>
          取消
        </button>
      </div>
      <CategoryGrid names={names} value={running?.category} onPick={onPick} />
    </section>
  )
}
