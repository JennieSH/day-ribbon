import { CATEGORY_IDS, nameOf, type Category, type Names } from '../domain/categories'

type Props = { names: Names; value?: Category | null; onPick: (category: Category) => void }

export function CategoryGrid({ names, value, onPick }: Props) {
  return (
    <div className="categories">
      {CATEGORY_IDS.map((id) => (
        <button
          key={id}
          className={id}
          aria-pressed={value === undefined ? undefined : value === id}
          onClick={() => onPick(id)}
        >
          {nameOf(id, names)}
        </button>
      ))}
    </div>
  )
}
