import { clock, STEP } from '../domain/segments'

type Props = { label: string; value: number; min: number; max: number; onChange: (minutes: number) => void }

/** iPhone 的時間輸入框不理會 30 分鐘的間隔，所以用選單 */
export function TimeSelect({ label, value, min, max, onChange }: Props) {
  const options = Array.from({ length: (max - min) / STEP + 1 }, (_, i) => min + i * STEP)
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {options.map((m) => (
        <option key={m} value={m}>
          {clock(m)}
        </option>
      ))}
    </select>
  )
}
