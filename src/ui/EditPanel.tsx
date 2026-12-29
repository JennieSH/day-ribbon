import { useState } from 'react'
import type { Names } from '../domain/categories'
import { DAY, STEP, type Segment } from '../domain/segments'
import { t } from '../i18n'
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
        <h2>{t.editTitle}</h2>
        <button className="quiet" onClick={onCancel}>
          {t.cancel}
        </button>
      </div>
      <div className="row">
        <TimeSelect
          label={t.start}
          value={draft.start}
          min={0}
          max={DAY - STEP}
          onChange={(start) => setDraft({ ...draft, start, end: Math.max(draft.end, start + STEP) })}
        />
        {t.to}
        <TimeSelect label={t.end} value={draft.end} min={draft.start + STEP} max={DAY} onChange={(end) => setDraft({ ...draft, end })} />
      </div>
      <CategoryGrid names={names} value={draft.category} onPick={(category) => setDraft({ ...draft, category })} />
      <div className="sheet-actions">
        <button className="primary" onClick={() => onSave(draft)}>
          {t.save}
        </button>
        <button onClick={onClear}>{t.clear}</button>
      </div>
    </section>
  )
}
