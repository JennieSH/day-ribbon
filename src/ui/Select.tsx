import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Category } from '../domain/categories'

const MAX_HEIGHT = 272
const OPTION_HEIGHT = 44
/** 下方要避開固定的導覽列 */
const NAV_HEIGHT = 96
const TYPING_PAUSE = 600

export type Option<T> = { value: T; label: string; swatch?: Category }
type Props<T> = { label: string; value: T; options: Option<T>[]; onChange: (value: T) => void }

/** 自己畫的下拉選單。焦點一直留在按鈕上，選單裡用 aria-activedescendant 標示目前的選項。 */
export function Select<T extends string | number>({ label, value, options, onChange }: Props<T>) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [menu, setMenu] = useState<{ up: boolean; maxHeight: number } | null>(null)
  const [active, setActive] = useState(0)
  const selected = options.findIndex((o) => o.value === value)

  const open = () => {
    const rect = button.current!.getBoundingClientRect()
    const below = innerHeight - rect.bottom - NAV_HEIGHT
    const above = rect.top - 16
    const up = below < Math.min(MAX_HEIGHT, options.length * OPTION_HEIGHT + 10) && above > below
    setMenu({ up, maxHeight: Math.max(OPTION_HEIGHT * 2, Math.min(MAX_HEIGHT, up ? above : below)) })
    setActive(Math.max(0, selected))
    // Safari 點按鈕不會給焦點
    button.current!.focus()
  }
  const close = () => setMenu(null)
  const pick = (index: number) => {
    close()
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
  }
  const move = (index: number) => {
    const next = Math.min(options.length - 1, Math.max(0, index))
    setActive(next)
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' })
  }

  // 打開時把目前的選項捲到中間
  useLayoutEffect(() => {
    const ul = list.current
    const li = ul?.children[selected] as HTMLElement | undefined
    if (menu && ul && li) ul.scrollTop = li.offsetTop - (ul.clientHeight - li.offsetHeight) / 2
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const onOutside = (e: PointerEvent) => {
      if (!root.current!.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', onOutside)
    return () => document.removeEventListener('pointerdown', onOutside)
  }, [menu])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return
    if (!menu) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) return
      e.preventDefault()
      return open()
    }
    if (e.key === 'ArrowDown') move(active + 1)
    else if (e.key === 'ArrowUp') move(active - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(options.length - 1)
    else if (e.key === 'Escape') close()
    else if (e.key === 'Enter' || e.key === ' ') pick(active)
    else if (e.key.length === 1) {
      // 打字跳到開頭相符的選項，例如輸入 14 跳到 14:00
      const { text, at } = typed.current
      typed.current = { text: (e.timeStamp - at < TYPING_PAUSE ? text : '') + e.key.toLowerCase(), at: e.timeStamp }
      const found = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text))
      if (found >= 0) move(found)
    } else return
    e.preventDefault()
  }

  return (
    <div className="select" ref={root}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={menu !== null}
        aria-controls={menu ? id : undefined}
        aria-activedescendant={menu ? `${id}-${active}` : undefined}
        onClick={() => (menu ? close() : open())}
        onKeyDown={onKeyDown}
        onBlur={close}
      >
        <span>{options[selected]?.label}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      {menu && (
        // 按住選單時不要搶走按鈕的焦點，否則還沒選到就關了
        <ul
          ref={list}
          id={id}
          role="listbox"
          aria-label={label}
          className={menu.up ? 'up' : undefined}
          style={{ maxHeight: menu.maxHeight }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === selected}
              className={i === active ? 'active' : undefined}
              onMouseMove={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {o.swatch && <span className={`swatch ${o.swatch}`} />}
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
