import { afterEach, expect, test } from 'vitest'
import { parseBackup } from './data/backup'
import { toCsv } from './data/csv'
import { nameOf, shortNameOf } from './domain/categories'
import { weekdayName } from './domain/date'
import { loadMessages } from './i18n'

afterEach(() => loadMessages('zh'))

test('切換後類別、星期、CSV 和錯誤訊息都是英文', () => {
  loadMessages('en')
  expect(nameOf('sleep')).toBe('Sleep')
  expect(weekdayName('2027-01-06')).toBe('Wed')
  expect(toCsv([{ date: '2027-01-06', edited: false, segments: [{ start: 0, end: 480, category: 'sleep' }] }], {})).toBe(
    '\uFEFFDate,Weekday,Start,End,Category,Hours\r\n2027-01-06,Wed,00:00,08:00,Sleep,8\r\n',
  )
  expect(() => parseBackup('{')).toThrow('incomplete')
})

test('自訂名稱不受語言影響，圓環上的簡稱中英文長度不同', () => {
  const names = { exercise: '健身房', life: 'Laundry day' }
  for (const language of ['zh', 'en'] as const) {
    loadMessages(language)
    expect(nameOf('exercise', names)).toBe('健身房')
    expect(shortNameOf('exercise', names)).toBe('健身')
    expect(shortNameOf('life', names)).toBe('Laundr')
  }
})
