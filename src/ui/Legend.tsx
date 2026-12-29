import { CATEGORY_IDS, nameOf, type Category, type Names } from '../domain/categories'
import { hours } from '../domain/segments'
import { t } from '../i18n'

type Props = { minutes: Record<Category, number>; blank: number; names: Names }

export function Legend({ minutes, blank, names }: Props) {
  return (
    <ul className="legend" aria-label={t.hoursByCategory}>
      {CATEGORY_IDS.filter((id) => minutes[id] > 0).map((id) => (
        <li key={id}>
          <span className={`swatch ${id}`} />
          <span className="name">{nameOf(id, names)}</span>
          <b>{hours(minutes[id])}</b>
        </li>
      ))}
      {blank > 0 && (
        <li>
          <span className="swatch blank" />
          <span className="name">{t.notRecorded}</span>
          <b>{hours(blank)}</b>
        </li>
      )}
    </ul>
  )
}
