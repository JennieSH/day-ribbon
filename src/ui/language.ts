import { useSyncExternalStore } from 'react'
import { language, LANGUAGES, loadMessages, t, type Language } from '../i18n'

// 和外觀一樣是這支手機的偏好，不放進備份
const KEY = 'day-ribbon:language'
const CHANGE = 'day-ribbon:language-change'

/** 沒選過就看手機的語言 */
function getLanguage(): Language {
  const saved = localStorage.getItem(KEY)
  if (saved !== null && Object.hasOwn(LANGUAGES, saved)) return saved as Language
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

export function applyLanguage() {
  loadMessages(getLanguage())
  document.documentElement.lang = t.htmlLang
  dispatchEvent(new Event(CHANGE))
}

export function setLanguage(next: Language) {
  localStorage.setItem(KEY, next)
  applyLanguage()
}

const subscribe = (onChange: () => void) => {
  addEventListener(CHANGE, onChange)
  return () => removeEventListener(CHANGE, onChange)
}

/** 在 App 訂閱，切換時整個畫面會重新顯示 */
export const useLanguage = () => useSyncExternalStore(subscribe, () => language)
