import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  label: string
  /** 從底部滑出的面板，不加的話是置中的對話框 */
  sheet?: boolean
  onClose: () => void
  children: ReactNode
}

/** 出現在畫面上就會打開，由外層決定要不要顯示。按 Esc 或點外面會關閉。 */
export function Modal({ label, sheet, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className={sheet ? 'sheet' : undefined}
      aria-label={label}
      onClose={onClose}
      // 內容都包在 dialog-body 裡，所以點到 dialog 本身就是點到外面
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="dialog-body">{children}</div>
    </dialog>
  )
}
