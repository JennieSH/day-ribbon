/** 固定 9 類。id 存在手機的紀錄裡，不要改；名稱可以在設定裡改。 */
export const CATEGORIES = {
  sleep: { name: '睡覺', short: '睡覺' },
  work: { name: '上課／工作', short: '上課' },
  english: { name: '英文', short: '英文' },
  reading: { name: '閱讀', short: '閱讀' },
  job: { name: '求職準備', short: '求職' },
  scroll: { name: '滑手機', short: '滑' },
  leisure: { name: '休息娛樂', short: '娛樂' },
  exercise: { name: '運動', short: '運動' },
  life: { name: '生活雜事', short: '雜事' },
} as const

export type Category = keyof typeof CATEGORIES
export type Names = Partial<Record<Category, string>>

export const CATEGORY_IDS = Object.keys(CATEGORIES) as Category[]
/** 目標是「至少要做到」，滑手機不適用。順序是新增目標時先帶入哪一個。 */
export const GOAL_IDS: Category[] = ['job', 'english', 'reading', 'exercise', 'work', 'sleep', 'leisure', 'life']
/** 每週目標時數，沒有列出的類別就是沒設目標。照加入的順序顯示。 */
export type Goals = Partial<Record<Category, number>>
export const goalsOf = (goals: Goals) => Object.entries(goals) as [Category, number][]

export const isCategory = (v: unknown): v is Category => typeof v === 'string' && Object.hasOwn(CATEGORIES, v)

export const nameOf = (id: Category, names: Names = {}) => names[id] ?? CATEGORIES[id].name
/** 圓環放不下全名。改過名稱的取前兩個字。 */
export const shortNameOf = (id: Category, names: Names = {}) => names[id]?.slice(0, 2) ?? CATEGORIES[id].short
