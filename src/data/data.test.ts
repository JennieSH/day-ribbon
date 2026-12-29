import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { backupFileName, clearAllData, createBackup, parseBackup, restoreBackup } from './backup'
import { applyTemplate, fillRange, openDay, replaceSegment } from './days'
import { db, DEFAULT_SETTINGS, getLastBackupAt, getRunning, getSettings, updateGoals, updateSettings } from './db'
import { finishAt, switchTo } from './running'

// 2027-01-06 是週三
const now = new Date(2027, 0, 6, 22)
const TODAY = '2027-01-06'
const YESTERDAY = '2027-01-05'
const sleep = (start: number, end: number) => ({ start, end, category: 'sleep' as const })

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()))
})
afterEach(() => vi.unstubAllGlobals())

test('打開今天會帶入睡覺 00:00 到 08:00', async () => {
  await openDay(TODAY, now)
  expect(await db.days.get(TODAY)).toEqual({ date: TODAY, segments: [sleep(0, 480)], edited: false })
})

test('平日和假日用不同的範本', async () => {
  await updateSettings({ weekend: [sleep(0, 600)] })
  await applyTemplate('2027-01-02')
  await applyTemplate('2027-01-04')
  expect((await db.days.get('2027-01-02'))?.segments).toEqual([sleep(0, 600)])
  expect((await db.days.get('2027-01-04'))?.segments).toEqual([sleep(0, 480)])
})

test('改範本會更新還沒改過的今天，不動昨天', async () => {
  await openDay(YESTERDAY, now)
  await openDay(TODAY, now)
  await updateSettings({ weekday: [sleep(1410, 450)] })
  await openDay(YESTERDAY, now)
  await openDay(TODAY, now)
  expect((await db.days.get(YESTERDAY))?.segments).toEqual([sleep(0, 480)])
  expect((await db.days.get(TODAY))?.segments).toEqual([sleep(0, 450), sleep(1410, 1440)])
})

test('改過的今天不會被範本蓋掉', async () => {
  await openDay(TODAY, now)
  await fillRange(TODAY, { start: 480, end: 540 }, 'life')
  await updateSettings({ weekday: [] })
  await openDay(TODAY, now)
  expect((await db.days.get(TODAY))?.segments).toHaveLength(2)
})

test('往回翻到更早的日子不會自動帶入', async () => {
  await openDay('2027-01-04', now)
  expect(await db.days.get('2027-01-04')).toBeUndefined()
})

test('縮短一段會留下空白', async () => {
  await openDay(TODAY, now)
  await replaceSegment(TODAY, { start: 0, end: 480 }, sleep(60, 420))
  expect((await db.days.get(TODAY))?.segments).toEqual([sleep(60, 420)])
})

test('備份後還原，內容完全相同', async () => {
  await openDay(TODAY, now)
  await fillRange(TODAY, { start: 480, end: 600 }, 'scroll')
  await updateSettings({ names: { life: '家務' }, goals: { job: 16, english: 7 } })
  const source = JSON.stringify(await createBackup(123))
  const days = await db.days.toArray()

  await db.days.clear()
  await updateSettings({ names: {}, goals: {} })
  await restoreBackup(parseBackup(source))

  expect(await db.days.toArray()).toEqual(days)
  expect(await getSettings()).toMatchObject({ names: { life: '家務' }, goals: { job: 16, english: 7 } })
  expect(await getLastBackupAt()).toBe(123)
})

test('拒絕有問題的備份檔', async () => {
  await openDay(TODAY, now)
  const good = await createBackup()
  const broken = (changes: object) => () => parseBackup(JSON.stringify({ ...good, ...changes }))
  const day = (segments: unknown[]) => ({ days: [{ date: TODAY, edited: true, segments }] })

  expect(() => parseBackup('{"app":')).toThrow('不完整')
  expect(broken({ app: 'speak-up' })).toThrow('不是 day-ribbon')
  expect(broken({ version: 2 })).toThrow('版本')
  expect(broken(day([sleep(0, 480), sleep(450, 600)]))).toThrow('時間紀錄')
  expect(broken(day([sleep(0, 45)]))).toThrow('時間紀錄')
  expect(broken(day([{ start: 0, end: 60, category: 'nope' }]))).toThrow('時間紀錄')
  expect(broken({ days: [good.days[0], good.days[0]] })).toThrow('時間紀錄')
  expect(broken({ settings: { ...good.settings, goals: { job: -1 } } })).toThrow('設定')
  expect(broken({ running: { date: TODAY, start: 45, category: 'work' } })).toThrow('時間紀錄')
  expect(broken({ running: { date: TODAY, start: 60, category: 'nope' } })).toThrow('時間紀錄')
})

test('正在做的事也會備份，較早的備份檔沒有這一欄也能還原', async () => {
  await switchTo('work', new Date(2027, 0, 6, 9))
  const running = await getRunning()
  const { running: saved, ...older } = await createBackup()
  expect(saved).toEqual({ date: TODAY, start: 540, category: 'work' })

  await restoreBackup(parseBackup(JSON.stringify(older)))
  expect(await getRunning()).toBeNull()
  await restoreBackup(parseBackup(JSON.stringify({ ...older, running })))
  expect(await getRunning()).toEqual(running)
})

test('清空後回到初始狀態，不動其他專案的 localStorage，再還原會完全相同', async () => {
  const storage = Object.assign(
    Object.create({
      removeItem(this: Record<string, unknown>, key: string) {
        delete this[key]
      },
    }),
    { 'day-ribbon:theme': 'dark', 'day-ribbon:language': 'en', 'speak-up:voice': 'x' },
  )
  vi.stubGlobal('localStorage', storage)
  await openDay(TODAY, now)
  await updateSettings({ names: { life: '家務' } })
  await switchTo('work', now)
  const before = await createBackup(123)

  await clearAllData()
  expect(await db.days.count()).toBe(0)
  expect(await getSettings()).toEqual(DEFAULT_SETTINGS)
  expect(await getRunning()).toBeNull()
  expect(await getLastBackupAt()).toBeNull()
  expect(Object.keys(storage)).toEqual(['speak-up:voice'])

  await restoreBackup(parseBackup(JSON.stringify(before)))
  expect(await createBackup(123)).toEqual(before)
})

test('備份檔名含日期和時間', () => {
  expect(backupFileName(new Date(2027, 0, 6, 9, 5))).toBe('day-ribbon-backup-20270106-0905.txt')
})

test('點下一個時，前一個自動存檔', async () => {
  await switchTo('work', new Date(2027, 0, 6, 9))
  await switchTo('scroll', new Date(2027, 0, 6, 12))
  await switchTo(null, new Date(2027, 0, 6, 13))
  expect((await db.days.get(TODAY))?.segments).toEqual([
    sleep(0, 480),
    { start: 540, end: 720, category: 'work' },
    { start: 720, end: 780, category: 'scroll' },
  ])
  expect(await getRunning()).toBeNull()
})

test('跨午夜時，隔天仍會帶入睡覺', async () => {
  await switchTo('scroll', new Date(2027, 0, 6, 23))
  await switchTo(null, new Date(2027, 0, 7, 1))
  expect((await db.days.get(TODAY))?.segments.at(-1)).toEqual({ start: 1380, end: 1440, category: 'scroll' })
  expect((await db.days.get('2027-01-07'))?.segments).toEqual([{ start: 0, end: 60, category: 'scroll' }, sleep(60, 480)])
})

test('忘了切換時不自動填滿，補上時間才存', async () => {
  await openDay(TODAY, now)
  await switchTo('work', new Date(2027, 0, 6, 9))
  await finishAt(660)
  expect((await db.days.get(TODAY))?.segments.at(-1)).toEqual({ start: 540, end: 660, category: 'work' })

  await switchTo('work', new Date(2027, 0, 6, 12))
  await switchTo(null, new Date(2027, 0, 6, 20))
  expect((await db.days.get(TODAY))?.segments).toHaveLength(2)
})

test('舊版只有一個目標的備份檔會轉成新格式', async () => {
  const { goals: _, ...rest } = DEFAULT_SETTINGS
  const old = (goalHours: unknown) =>
    JSON.stringify({ app: 'day-ribbon', version: 1, exportedAt: 1, days: [], settings: { ...rest, goalHours } })
  expect(parseBackup(old(20)).settings.goals).toEqual({ job: 20 })
  expect(parseBackup(old(null)).settings.goals).toEqual({})
  expect(() => parseBackup(old(-1))).toThrow('設定')
})

test('手機裡舊版的目標會保留', async () => {
  const { goals: _, ...rest } = DEFAULT_SETTINGS
  await db.meta.put({ key: 'app', settings: { ...rest, goalHours: 20 } as never })
  expect((await getSettings()).goals).toEqual({ job: 20 })
  await updateGoals((goals) => ({ ...goals, english: 5 }))
  expect((await getSettings()).goals).toEqual({ job: 20, english: 5 })
})
