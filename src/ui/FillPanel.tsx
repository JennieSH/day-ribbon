import { useState } from 'react'
import { nameOf, type Category, type Names } from '../domain/categories'
import { clock, roundUp, STEP, type Range } from '../domain/segments'
import { t } from '../i18n'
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
          <h2>{t.fillTitle(clock(gap.start))}</h2>
          <button className="quiet" onClick={onSkip}>
            {t.skip}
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
          {preset ? t.startedUntilWhen(clock(gap.start), nameOf(category, names)) : t.untilWhen(nameOf(category, names))}
        </h2>
        <button className="quiet" onClick={preset ? onSkip : () => setCategory(undefined)}>
          {preset ? t.discard : t.chooseAgain}
        </button>
      </div>
      {suggested > gap.start && (
        <button className={`suggested ${category}`} onClick={() => fill(suggested)}>
          {isNow ? t.untilNow(clock(suggested)) : t.wholeGap(clock(suggested))}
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
