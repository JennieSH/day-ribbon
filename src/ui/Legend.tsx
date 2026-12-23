import { CATEGORY_IDS, nameOf, type Category, type Names } from '../domain/categories'
import { hours } from '../domain/segments'

type Props = { minutes: Record<Category, number>; blank: number; names: Names }

export function Legend({ minutes, blank, names }: Props) {
  return (
    <ul className="legend" aria-label="各類時數">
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
          <span className="name">沒有記錄</span>
          <b>{hours(blank)}</b>
        </li>
      )}
    </ul>
  )
}
