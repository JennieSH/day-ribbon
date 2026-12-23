import { useState } from 'react'
import { nameOf, type Category, type Names } from '../domain/categories'
import { clock, roundUp, STEP, type Range } from '../domain/segments'
import { CategoryGrid } from './CategoryGrid'

type Props = {
  gap: Range
  elapsed: number
  names: Names
  /** 類別已知，只問結束時間 */
  preset?: Category
  onFill: (range: Range, category: Category) => void
  onSkip: () => void
}

/** 補一段空白：先選類別，再選做到幾點 */
export function FillPanel({ gap, elapsed, names, preset, onFill, onSkip }: Props) {
  const [category, setCategory] = useState(preset)

  if (!category)
    return (
      <section className="panel">
        <div className="panel-head">
          <h2>{clock(gap.start)} 之後在做什麼？</h2>
          <button className="quiet" onClick={onSkip}>
            跳過
          </button>
        </div>
        <CategoryGrid names={names} onPick={setCategory} />
      </section>
    )

  const fill = (end: number) => onFill({ start: gap.start, end }, category)
  const nowEnd = roundUp(elapsed)
  // 空白包含現在時，最常用的是「到現在」，不是到午夜
  const isNow = nowEnd < gap.end
  const suggested = isNow ? nowEnd : gap.end
  const ends = Array.from({ length: Math.max(0, gap.end - gap.start) / STEP }, (_, i) => gap.start + (i + 1) * STEP)
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>
          {preset && `${clock(gap.start)} 開始的`}
          {nameOf(category, names)}到幾點？
        </h2>
        <button className="quiet" onClick={preset ? onSkip : () => setCategory(undefined)}>
          {preset ? '不記' : '重選'}
        </button>
      </div>
      {suggested > gap.start && (
        <button className={`suggested ${category}`} onClick={() => fill(suggested)}>
          {isNow ? '到現在' : '整段都是，到'} {clock(suggested)}
        </button>
      )}
      <div className="times">
        {ends
          .filter((end) => end !== suggested)
          .map((end) => (
            <button key={end} onClick={() => fill(end)}>
              {clock(end)}
            </button>
          ))}
      </div>
    </section>
  )
}
