import type { Settings } from '../data/db'
import type { DateKey } from '../domain/date'
import { HistoryPage } from './HistoryPage'
import { WeekPage } from './WeekPage'

const VIEWS = { week: '本週', history: '長卷' } as const
export type ReviewView = keyof typeof VIEWS

type Props = {
  view: ReviewView
  onView: (view: ReviewView) => void
  date: DateKey
  now: Date
  settings: Settings
  onDate: (date: DateKey) => void
  onOpenDay: (date: DateKey) => void
}

export function ReviewPage({ view, onView, ...props }: Props) {
  return (
    <>
      <div className="views">
        {(Object.keys(VIEWS) as ReviewView[]).map((key) => (
          <button key={key} aria-pressed={view === key} onClick={() => onView(key)}>
            {VIEWS[key]}
          </button>
        ))}
      </div>
      {view === 'week' ? (
        <WeekPage {...props} />
      ) : (
        <HistoryPage now={props.now} names={props.settings.names} onOpenDay={props.onOpenDay} />
      )}
    </>
  )
}
