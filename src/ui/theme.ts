export const THEMES = { system: '跟隨系統', light: '淺色', dark: '深色' } as const
export type Theme = keyof typeof THEMES

/** 套用後發出，讓不吃 CSS 的 canvas 重畫 */
export const THEME_CHANGE = 'day-ribbon:theme-change'

// 存在 localStorage，index.html 才能在畫面出現前讀到，不會先閃一下淺色
const KEY = 'day-ribbon:theme'
const systemDark = matchMedia('(prefers-color-scheme: dark)')

export function getTheme(): Theme {
  const saved = localStorage.getItem(KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'system'
}

export function applyTheme() {
  const theme = getTheme()
  const root = document.documentElement
  root.dataset.theme = theme === 'system' ? (systemDark.matches ? 'dark' : 'light') : theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim())
  dispatchEvent(new Event(THEME_CHANGE))
}

export function setTheme(theme: Theme) {
  if (theme === 'system') localStorage.removeItem(KEY)
  else localStorage.setItem(KEY, theme)
  applyTheme()
}

systemDark.addEventListener('change', applyTheme)
