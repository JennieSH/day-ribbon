import { t } from '../i18n'

/** 固定 9 類。id 存在手機的紀錄裡，不要改；預設名稱在 src/i18n.ts，使用者可以在設定裡改。 */
export const CATEGORY_IDS = ['sleep', 'work', 'english', 'reading', 'job', 'scroll', 'leisure', 'exercise', 'life'] as const

export type Category = (typeof CATEGORY_IDS)[number]
export type Names = Partial<Record<Category, string>>

/** 目標是「至少要做到」，滑手機不適用。順序是新增目標時先帶入哪一個。 */
export const GOAL_IDS: Category[] = ['job', 'english', 'reading', 'exercise', 'work', 'sleep', 'leisure', 'life']
/** 每週目標時數，沒有列出的類別就是沒設目標。照加入的順序顯示。 */
export type Goals = Partial<Record<Category, number>>
export const goalsOf = (goals: Goals) => Object.entries(goals) as [Category, number][]

export const isCategory = (v: unknown): v is Category => (CATEGORY_IDS as readonly unknown[]).includes(v)

export const nameOf = (id: Category, names: Names = {}) => names[id] ?? t.categories[id].name
/** 圓環放不下全名。改過名稱的取前兩個字，英文取第一個單字、最多 6 個字母。 */
export function shortNameOf(id: Category, names: Names = {}) {
  const name = names[id]
  if (!name) return t.categories[id].short
  return /^[\x20-\x7e]+$/.test(name) ? name.split(' ')[0]!.slice(0, 6) : name.slice(0, 2)
}
