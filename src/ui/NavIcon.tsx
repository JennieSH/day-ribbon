import type { ReactNode } from 'react'

const ICONS = {
  // 分段的 24 小時圓環。只留一個缺口會像載入中的轉圈
  day: <circle cx="12" cy="12" r="8" pathLength="100" strokeDasharray="36 9 25 9 12 9" transform="rotate(-90 12 12)" />,
  // 疊起來的色帶
  review: <path d="M4 6.5h16M4 12h10M4 17.5h13" />,
  settings: (
    <>
      <path d="M10.5 5.8L10.6 3.3L13.4 3.3L13.5 5.8L15.3 6.5L17.2 4.9L19.1 6.8L17.5 8.7L18.2 10.5L20.7 10.6L20.7 13.4L18.2 13.5L17.5 15.3L19.1 17.2L17.2 19.1L15.3 17.5L13.5 18.2L13.4 20.7L10.6 20.7L10.5 18.2L8.7 17.5L6.8 19.1L4.9 17.2L6.5 15.3L5.8 13.5L3.3 13.4L3.3 10.6L5.8 10.5L6.5 8.7L4.9 6.8L6.8 4.9L8.7 6.5Z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
} satisfies Record<string, ReactNode>

export const NavIcon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {ICONS[name]}
  </svg>
)
