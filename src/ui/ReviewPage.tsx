import type { Settings } from '../data/db'
import type { DateKey } from '../domain/date'
import type { Running } from '../domain/running'
import { t } from '../i18n'
import { HistoryPage } from './HistoryPage'
import { WeekPage } from './WeekPage'

const VIEWS = ['week', 'history'] as const
export type ReviewView = (typeof VIEWS)[number]

type Props = {
  view: ReviewView
  onView: (view: ReviewView) => void
  date: DateKey
  now: Date
  settings: Settings
  running: Running | null
  onDate: (date: DateKey) => void
  onOpenDay: (date: DateKey) => void
}

export function ReviewPage({ view, onView, ...props }: Props) {
  return (
    <>
      <header className="title">
        <h1>{t.pages.review}</h1>
        <div className="views">
          {VIEWS.map((key) => (
            <button key={key} aria-pressed={view === key} onClick={() => onView(key)}>
              {t.views[key]}
            </button>
          ))}
        </div>
      </header>
      {view === 'week' ? (
        <WeekPage {...props} />
      ) : (
        <HistoryPage now={props.now} names={props.settings.names} running={props.running} onOpenDay={props.onOpenDay} />
      )}
    </>
  )
}
