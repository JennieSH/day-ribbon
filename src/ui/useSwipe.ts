import { useRef, type TouchEvent } from 'react'

const MIN_DISTANCE = 60
const MAX_TIME = 600
/** iPhone 從螢幕邊緣滑動是返回手勢，不要搶 */
const EDGE = 30

type Start = { x: number; y: number; at: number }

/** 左右滑動。上下捲動、兩指縮放和面板裡的滑動都不算。 */
export function useSwipe(onLeft: () => void, onRight: () => void) {
  const start = useRef<Start | null>(null)
  return {
    onTouchStart: (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0]!
      const ignored = e.touches.length > 1 || x < EDGE || x > innerWidth - EDGE || (e.target as Element).closest('dialog')
      start.current = ignored ? null : { x, y, at: e.timeStamp }
    },
    onTouchCancel: () => {
      start.current = null
    },
    onTouchEnd: (e: TouchEvent) => {
      const from = start.current
      start.current = null
      if (!from || e.timeStamp - from.at > MAX_TIME) return
      const { clientX, clientY } = e.changedTouches[0]!
      const dx = clientX - from.x
      if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(clientY - from.y) * 1.5) return
      if (dx < 0) onLeft()
      else onRight()
    },
  }
}
