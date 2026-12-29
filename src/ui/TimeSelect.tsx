import { clock, STEP } from '../domain/segments'
import { Select } from './Select'

type Props = { label: string; value: number; min: number; max: number; onChange: (minutes: number) => void }

/** iPhone 的時間輸入框不理會 30 分鐘的間隔，所以用選單 */
export function TimeSelect({ label, value, min, max, onChange }: Props) {
  const options = Array.from({ length: (max - min) / STEP + 1 }, (_, i) => min + i * STEP)
  return <Select label={label} value={value} options={options.map((m) => ({ value: m, label: clock(m) }))} onChange={onChange} />
}
