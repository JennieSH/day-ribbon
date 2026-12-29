import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { getRunning, getSettings } from '../data/db'
import { homeDate, type DateKey } from '../domain/date'
import { t } from '../i18n'
import { DayPage } from './DayPage'
import { useLanguage } from './language'
import { NavIcon } from './NavIcon'
import { ReviewPage, type ReviewView } from './ReviewPage'
import { SettingsPage } from './SettingsPage'
import { useNow } from './useNow'
import { useAutoPersistence } from './usePersistentStorage'

const PAGES = ['day', 'review', 'settings'] as const
type Page = (typeof PAGES)[number]

export function App() {
  useLanguage()
  const now = useNow()
  const [page, setPage] = useState<Page>('day')
  // 放在這裡，從某一天回來時才會停在原本的檢視
  const [view, setView] = useState<ReviewView>('week')
  // 沒有指定日期時跟著今天走，App 開著過夜也會換日
  const [picked, setPicked] = useState<DateKey | null>(null)
  const settings = useLiveQuery(getSettings)
  const running = useLiveQuery(getRunning)
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()
  useAutoPersistence()

  const home = homeDate(now)
  const date = picked ?? home
  const goTo = (next: DateKey) => setPicked(next === home ? null : next)
  const show = (next: Page) => {
    setPage(next)
    scrollTo(0, 0)
  }

  const openDay = (next: DateKey) => {
    goTo(next)
    show('day')
  }

  if (!settings || running === undefined) return null
  return (
    <>
      <main>
        {needRefresh && (
          <p className="notice row">
            {t.newVersion} <button onClick={() => updateServiceWorker(true)}>{t.update}</button>
          </p>
        )}
        {page === 'day' && (
          <DayPage key={date} date={date} now={now} names={settings.names} running={running} onDate={goTo} onBackup={() => show('settings')} />
        )}
        {page === 'review' && (
          <ReviewPage view={view} onView={setView} date={date} now={now} settings={settings} running={running} onDate={goTo} onOpenDay={openDay} />
        )}
        {page === 'settings' && <SettingsPage settings={settings} />}
      </main>
      <nav>
        {PAGES.map((key) => (
          <button
            key={key}
            aria-current={page === key ? 'page' : undefined}
            onClick={() => {
              // 已經在單日時再按一次，回到今天
              if (key === 'day' && page === 'day') setPicked(null)
              show(key)
            }}
          >
            <NavIcon name={key} />
            {t.pages[key]}
          </button>
        ))}
      </nav>
    </>
  )
}
