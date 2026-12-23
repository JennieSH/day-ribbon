import { useState } from 'react'
import type { Names } from '../domain/categories'
import { DAY, STEP, type Segment } from '../domain/segments'
import { CategoryGrid } from './CategoryGrid'
import { TimeSelect } from './TimeSelect'

type Props = {
  segment: Segment
  names: Names
  onSave: (segment: Segment) => void
  onClear: () => void
  onCancel: () => void
}

export function EditPanel({ segment, names, onSave, onClear, onCancel }: Props) {
  const [draft, setDraft] = useState(segment)
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>修改這段</h2>
        <button className="quiet" onClick={onCancel}>
          取消
        </button>
      </div>
      <div className="row">
        <TimeSelect
          label="開始"
          value={draft.start}
          min={0}
          max={DAY - STEP}
          onChange={(start) => setDraft({ ...draft, start, end: Math.max(draft.end, start + STEP) })}
        />
        到
        <TimeSelect label="結束" value={draft.end} min={draft.start + STEP} max={DAY} onChange={(end) => setDraft({ ...draft, end })} />
      </div>
      <CategoryGrid names={names} value={draft.category} onPick={(category) => setDraft({ ...draft, category })} />
      <div className="row">
        <button className="primary" onClick={() => onSave(draft)}>
          儲存
        </button>
        <button onClick={onClear}>清成空白</button>
      </div>
    </section>
  )
}
