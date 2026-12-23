/** 固定 8 類。id 存在手機的紀錄裡，不要改；名稱可以在設定裡改。 */
export const CATEGORIES = {
  sleep: { name: '睡覺', short: '睡覺' },
  work: { name: '上課／工作', short: '上課' },
  english: { name: '英文', short: '英文' },
  job: { name: '求職準備', short: '求職' },
  scroll: { name: '滑手機', short: '滑' },
  leisure: { name: '休息娛樂', short: '娛樂' },
  exercise: { name: '運動', short: '運動' },
  life: { name: '生活雜事', short: '雜事' },
} as const

export type Category = keyof typeof CATEGORIES
export type Names = Partial<Record<Category, string>>

export const CATEGORY_IDS = Object.keys(CATEGORIES) as Category[]
export const isCategory = (v: unknown): v is Category => typeof v === 'string' && Object.hasOwn(CATEGORIES, v)

export const nameOf = (id: Category, names: Names = {}) => names[id] ?? CATEGORIES[id].name
/** 圓環放不下全名。改過名稱的取前兩個字。 */
export const shortNameOf = (id: Category, names: Names = {}) => names[id]?.slice(0, 2) ?? CATEGORIES[id].short
