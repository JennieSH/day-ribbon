import type { ReactNode } from 'react'
import { nameOf, shortNameOf, type Names } from '../domain/categories'
import { clock, DAY, type Range, type Slot } from '../domain/segments'
import { t } from '../i18n'

const CENTER = 185
const INNER = 94
const OUTER = 146
/** 滑手機往外凸，不靠顏色也認得出來 */
const SCROLL_OUTER = 160
const HALF_GAP = 1.1

const point = (minutes: number, radius: number) => {
  const angle = (minutes / DAY) * 2 * Math.PI
  return `${(CENTER + radius * Math.sin(angle)).toFixed(2)} ${(CENTER - radius * Math.cos(angle)).toFixed(2)}`
}

function arc({ start, end }: Range, outer: number) {
  // 整天只有一段時，頭尾重疊會畫不出來，所以一律留縫
  const gap = (radius: number) => ((HALF_GAP / radius) * DAY) / (2 * Math.PI)
  const [o, i] = [gap(outer), gap(INNER)]
  const large = end - start > DAY / 2 ? 1 : 0
  return `M${point(start + o, outer)}A${outer} ${outer} 0 ${large} 1 ${point(end - o, outer)}L${point(end - i, INNER)}A${INNER} ${INNER} 0 ${large} 0 ${point(start + i, INNER)}Z`
}

type Props = {
  slots: Slot[]
  elapsed: number
  names: Names
  selected: Range | null
  /** 數字改變時重播一圈動畫 */
  replay: number
  onSelect: (slot: Slot) => void
  children: ReactNode
}

export function Ring({ slots, elapsed, names, selected, replay, onSelect, children }: Props) {
  // 還沒到的時間不是漏記，不畫斜線
  const parts = slots.flatMap((slot) =>
    slot.category === null && slot.start < elapsed && elapsed < slot.end
      ? [
          { slot, start: slot.start, end: elapsed },
          { slot, start: elapsed, end: slot.end },
        ]
      : [{ slot, start: slot.start, end: slot.end }],
  )

  return (
    <div className="ring">
      <svg viewBox="0 0 370 370" role="group" aria-label={t.ringLabel}>
        <defs>
          <pattern id="blank" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="1.5" height="6" fill="var(--hatch)" />
          </pattern>
          <mask id="sweep" maskUnits="userSpaceOnUse" x="0" y="0" width="370" height="370">
            <circle
              key={replay}
              className="sweep"
              cx={CENTER}
              cy={CENTER}
              r="126"
              fill="none"
              stroke="#fff"
              strokeWidth="80"
              pathLength="1"
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
            />
          </mask>
        </defs>
        <g mask="url(#sweep)">
          {parts.map(({ slot, start, end }) => {
            const { category } = slot
            const future = category === null && start >= elapsed
            const outer = category === 'scroll' ? SCROLL_OUTER : OUTER
            const [x, y] = point((start + end) / 2, (outer + INNER) / 2).split(' ')
            const label = category && shortNameOf(category, names)
            const isSelected = selected !== null && slot.start === selected.start && slot.end === selected.end
            const select = future ? undefined : () => onSelect(slot)
            return (
              <g key={start} opacity={selected && !isSelected ? 0.35 : 1}>
                <path
                  d={arc({ start, end }, outer)}
                  fill={category ? `var(--${category})` : future ? 'var(--line)' : 'url(#blank)'}
                  opacity={future ? 0.5 : 1}
                  pointerEvents="all"
                  {...(select && {
                    role: 'button',
                    tabIndex: 0,
                    'aria-label': t.slotLabel(category ? nameOf(category, names) : t.notRecorded, clock(slot.start), clock(slot.end)),
                    onClick: select,
                    onKeyDown: (e) => {
                      if (e.key !== 'Enter' && e.key !== ' ') return
                      e.preventDefault()
                      select()
                    },
                  })}
                />
                {label && end - start >= (label.length > 4 ? 90 : 60) && (
                  <text x={x} y={y} fill={`var(--on-${category})`}>
                    {label}
                  </text>
                )}
              </g>
            )
          })}
        </g>
        {[0, 6, 12, 18].map((hour) => {
          const [x, y] = point(hour * 60, 173).split(' ')
          return (
            <text key={hour} className="tick" x={x} y={y}>
              {hour}
            </text>
          )
        })}
      </svg>
      <div className="center">{children}</div>
    </div>
  )
}
