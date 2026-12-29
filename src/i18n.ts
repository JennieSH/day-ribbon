import type { Category } from './domain/categories'

export const LANGUAGES = { zh: '中文', en: 'English' } as const
export type Language = keyof typeof LANGUAGES

const zh = {
  locale: 'zh-TW',
  htmlLang: 'zh-Hant',
  /** short 給圓環用，那裡放不下全名 */
  categories: {
    sleep: { name: '睡覺', short: '睡覺' },
    work: { name: '上課／工作', short: '上課' },
    english: { name: '英文', short: '英文' },
    reading: { name: '閱讀', short: '閱讀' },
    job: { name: '求職準備', short: '求職' },
    scroll: { name: '滑手機', short: '滑' },
    leisure: { name: '休息娛樂', short: '娛樂' },
    exercise: { name: '運動', short: '運動' },
    life: { name: '生活雜事', short: '雜事' },
  } as Record<Category, { name: string; short: string }>,
  nameMaxLength: 8,
  /** 從週一開始 */
  weekdays: ['一', '二', '三', '四', '五', '六', '日'],
  dayTitle: (date: string, weekday: string) => `${date} 週${weekday}`,
  dateRange: (from: string, to: string) => `${from} 到 ${to}`,
  dayCount: (n: number) => `${n} 天`,
  hoursUnit: '小時',
  hourCount: (h: string) => `${h} 小時`,

  pages: { day: '單日', review: '回顧', settings: '設定' },
  views: { week: '週', history: '長卷' },
  themes: { system: '跟隨系統', light: '淺色', dark: '深色' },

  cancel: '取消',
  save: '儲存',
  start: '開始',
  end: '結束',
  to: '到',
  notRecorded: '沒有記錄',
  hoursByCategory: '各類時數',

  newVersion: '有新版本',
  update: '更新',

  previousDay: '前一天',
  nextDay: '後一天',
  applyRoutine: '帶入固定作息',
  fillYesterday: (h: string) => `補昨天的空白（${h} 小時）`,
  backupDue: (days: number) => `超過 ${days} 天沒備份`,
  goBackup: '去備份',
  closeReminder: '關閉提醒，14 天後再出現',
  ringLabel: '24 小時圓環',
  slotLabel: (name: string, start: string, end: string) => `${name} ${start} 到 ${end}`,

  editTitle: '修改這段',
  clear: '清成空白',
  fillTitle: (start: string) => `${start} 之後在做什麼？`,
  skip: '跳過',
  untilWhen: (name: string) => `${name}到幾點？`,
  startedUntilWhen: (start: string, name: string) => `${start} 開始的${name}到幾點？`,
  discard: '不記',
  chooseAgain: '重選',
  untilNow: (end: string) => `到現在 ${end}`,
  wholeGap: (end: string) => `整段都是，到 ${end}`,

  startNow: '現在開始…',
  startNowTitle: '現在開始做什麼？',
  runningSince: (name: string, start: string) => `${name}，${start} 開始`,
  switch: '切換',
  stop: '結束',

  previousWeek: '前一週',
  nextWeek: '後一週',
  weekScroll: (name: string, isThisWeek: boolean) => `${isThisWeek ? '這週' : '那週'}${name}`,
  workdays: (n: string) => `＝ ${n} 個工作天`,
  /** change 是 same 時不看 h */
  weekChange: (change: 'same' | 'more' | 'less', h: string, isThisWeek: boolean) => {
    const base = isThisWeek ? '上週同期' : '前一週'
    return change === 'same' ? `和${base}一樣` : `比${base}${change === 'more' ? '多' : '少'} ${h} 小時`
  },
  goalProgress: (h: string, goal: number) => `${h} / ${goal} 小時`,
  weeklyGoalOf: (name: string) => `${name}每週目標`,

  historyEmpty: '還沒有紀錄。先到「單日」補一天，這裡就會出現第一條色帶。',
  focusLegend: '各類時數，點一下只看那一類',
  historyLabel: (days: number) => `${days} 天的色帶，由上往下是由舊到新`,

  back: '返回',
  routinesAndGoals: '作息與目標',
  appearanceAndLanguage: '外觀與語言',
  routines: '固定作息',
  routinesHelp: '每天自動帶入。修改後，今天若還沒記錄過也會更新，更早的紀錄不變。',
  weekday: '平日',
  weekend: '週末',
  routineCategory: (title: string, n: number) => `${title}第 ${n} 段類別`,
  routineStart: (title: string, n: number) => `${title}第 ${n} 段開始`,
  routineEnd: (title: string, n: number) => `${title}第 ${n} 段結束`,
  removeRoutine: (title: string, n: number) => `刪除${title}第 ${n} 段`,
  crossesMidnight: '結束早於開始的，會算成跨過午夜。',
  overlaps: '有時間重疊，下面的會蓋過上面的。',
  addRoutine: '新增一段',
  weeklyGoals: '每週目標',
  goalCategory: (name: string) => `${name}目標的類別`,
  goalHours: (name: string) => `${name}每週目標時數`,
  removeGoal: (name: string) => `刪除${name}目標`,
  addGoal: '新增目標',
  appearance: '外觀',
  language: '語言',
  categoryNames: '類別名稱',
  nameLabel: (name: string) => `${name}的名稱`,
  namesHelp: '清空就會恢復原本的名稱。',

  backupTitle: '備份與匯出',
  backupWarning: { before: '資料只存在這支手機，', strong: '從主畫面移除 App 或換手機就會消失。' },
  lastBackup: (time: string) => `上次備份：${time}`,
  never: '從來沒有',
  backup: '備份',
  backupNow: '立即備份',
  restoreFrom: '從備份檔還原',
  restoreTitle: '從備份檔還原',
  restoreWarning: '還原會完全取代目前的紀錄和設定，無法復原。',
  currentData: (summary: string) => `目前：${summary}`,
  backupData: (summary: string, time: string) => `備份檔：${summary}（${time}）`,
  dataSummary: (days: number, from: string, to: string) => `${days} 天，${from} 到 ${to}`,
  noRecords: '沒有紀錄',
  replace: '用備份檔取代',
  restored: '已還原。',
  failed: (reason: string) => `失敗：${reason}`,
  backupCancelled: '已取消，沒有備份。',
  backupSent: '已送出。請到「檔案」確認有存到。',
  exportCsv: '匯出 CSV',
  exportNow: '匯出',
  exportHelp: '給 Google Sheet 或 Excel 分析用，不能用來還原。',
  exported: '已匯出。',
  exportCancelled: '已取消，沒有匯出。',
  persistence: '持久儲存',
  persisted: '已允許，系統不會自動清掉資料。',
  notPersisted: '未允許，空間不足或太久沒開時可能清掉資料，請記得備份。',
  clearData: '清空全部資料',
  clearHelp: '刪除所有紀錄和設定，回到第一次使用的樣子。',
  clearWarning: (summary: string) => [
    `會刪掉全部紀錄（${summary}）、固定作息、目標和類別名稱。`,
    '刪掉後只能用備份檔還原。',
    '外觀和語言也會回到預設，備份檔不含這兩項。',
  ],
  clearBackupFirst: '先備份',
  clearConfirm: '確定清空',

  csvHeader: ['日期', '星期', '開始', '結束', '類別', '時數'],
  backupErrors: {
    unreadable: '檔案不完整，或不是備份檔。',
    wrongApp: '這不是 day-ribbon 的備份檔。',
    version: '備份檔的版本不符，請先更新 App。',
    date: '備份檔缺少日期。',
    days: '備份檔的時間紀錄有誤，沒有還原任何資料。',
    settings: '備份檔的設定有誤，沒有還原任何資料。',
  },
}

/** 以中文為準，英文漏翻時型別檢查不會過 */
export type Messages = typeof zh

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

const en: Messages = {
  locale: 'en-US',
  htmlLang: 'en',
  categories: {
    sleep: { name: 'Sleep', short: 'Sleep' },
    work: { name: 'Class/Work', short: 'Work' },
    english: { name: 'English', short: 'Eng' },
    reading: { name: 'Reading', short: 'Read' },
    job: { name: 'Job prep', short: 'Job' },
    scroll: { name: 'Scrolling', short: 'Scroll' },
    leisure: { name: 'Leisure', short: 'Fun' },
    exercise: { name: 'Exercise', short: 'Gym' },
    life: { name: 'Chores', short: 'Chores' },
  },
  nameMaxLength: 16,
  weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  dayTitle: (date, weekday) => `${weekday} ${date}`,
  dateRange: (from, to) => `${from} – ${to}`,
  dayCount: days,
  hoursUnit: 'hours',
  hourCount: (h) => `${h} h`,

  pages: { day: 'Day', review: 'Review', settings: 'Settings' },
  views: { week: 'Week', history: 'History' },
  themes: { system: 'System', light: 'Light', dark: 'Dark' },

  cancel: 'Cancel',
  save: 'Save',
  start: 'Start',
  end: 'End',
  to: 'to',
  notRecorded: 'Not recorded',
  hoursByCategory: 'Hours by category',

  newVersion: 'New version available',
  update: 'Update',

  previousDay: 'Previous day',
  nextDay: 'Next day',
  applyRoutine: 'Fill in my routine',
  fillYesterday: (h) => `Fill in yesterday’s gaps (${h} h)`,
  backupDue: (n) => `No backup for over ${days(n)}`,
  goBackup: 'Back up',
  closeReminder: 'Close reminder for 14 days',
  ringLabel: '24-hour ring',
  slotLabel: (name, start, end) => `${name}, ${start} to ${end}`,

  editTitle: 'Edit this block',
  clear: 'Clear',
  fillTitle: (start) => `What did you do from ${start}?`,
  skip: 'Skip',
  untilWhen: (name) => `${name} until when?`,
  startedUntilWhen: (start, name) => `${name} from ${start} until when?`,
  discard: 'Discard',
  chooseAgain: 'Back',
  untilNow: (end) => `Until now, ${end}`,
  wholeGap: (end) => `The whole gap, until ${end}`,

  startNow: 'Start now…',
  startNowTitle: 'What are you starting?',
  runningSince: (name, start) => `${name} since ${start}`,
  switch: 'Switch',
  stop: 'Stop',

  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  weekScroll: (name, isThisWeek) => `${name} ${isThisWeek ? 'this week' : 'that week'}`,
  workdays: (n) => `= ${n} ${n === '1' ? 'workday' : 'workdays'}`,
  weekChange: (change, h, isThisWeek) => {
    const base = isThisWeek ? 'this point last week' : 'the week before'
    return change === 'same' ? `Same as ${base}` : `${h} h ${change} than ${base}`
  },
  goalProgress: (h, goal) => `${h} / ${goal} h`,
  weeklyGoalOf: (name) => `${name} weekly goal`,

  historyEmpty: 'Nothing recorded yet. Fill in a day under “Day” and its ribbon will show up here.',
  focusLegend: 'Hours by category. Tap one to show only that category',
  historyLabel: (n) => `Ribbons for ${days(n)}, oldest at the top`,

  back: 'Back',
  routinesAndGoals: 'Routine and goals',
  appearanceAndLanguage: 'Appearance and language',
  routines: 'Routine',
  routinesHelp: 'Filled in automatically every day. Changes also apply to today if you haven’t recorded anything yet. Earlier days stay as they are.',
  weekday: 'Weekdays',
  weekend: 'Weekends',
  routineCategory: (title, n) => `${title} block ${n} category`,
  routineStart: (title, n) => `${title} block ${n} start`,
  routineEnd: (title, n) => `${title} block ${n} end`,
  removeRoutine: (title, n) => `Delete ${title} block ${n}`,
  crossesMidnight: 'Blocks that end before they start run past midnight.',
  overlaps: 'Some blocks overlap. Lower ones replace the ones above.',
  addRoutine: 'Add block',
  weeklyGoals: 'Weekly goals',
  goalCategory: (name) => `Category for the ${name} goal`,
  goalHours: (name) => `${name} weekly goal in hours`,
  removeGoal: (name) => `Delete ${name} goal`,
  addGoal: 'Add goal',
  appearance: 'Appearance',
  language: 'Language',
  categoryNames: 'Category names',
  nameLabel: (name) => `Name for ${name}`,
  namesHelp: 'Clear a name to restore the original.',

  backupTitle: 'Backup and export',
  backupWarning: {
    before: 'Your data is stored only on this phone. ',
    strong: 'Removing the app from the Home Screen or changing phones erases it.',
  },
  lastBackup: (time) => `Last backup: ${time}`,
  never: 'never',
  backup: 'Backup',
  backupNow: 'Back up now',
  restoreFrom: 'Restore…',
  restoreTitle: 'Restore from backup',
  restoreWarning: 'Restoring replaces all current records and settings. This can’t be undone.',
  currentData: (summary) => `Current: ${summary}`,
  backupData: (summary, time) => `Backup: ${summary} (${time})`,
  dataSummary: (n, from, to) => `${days(n)}, ${from} to ${to}`,
  noRecords: 'no records',
  replace: 'Replace with backup',
  restored: 'Restored.',
  failed: (reason) => `Failed: ${reason}`,
  backupCancelled: 'Cancelled. Nothing was backed up.',
  backupSent: 'Sent. Check the Files app to make sure it was saved.',
  exportCsv: 'Export CSV',
  exportNow: 'Export',
  exportHelp: 'For analysis in Google Sheets or Excel. It can’t be used to restore.',
  exported: 'Exported.',
  exportCancelled: 'Cancelled. Nothing was exported.',
  persistence: 'Persistent storage',
  persisted: 'Allowed. The system won’t clear your data automatically.',
  notPersisted: 'Not allowed. Your data may be cleared if space runs low or you don’t open the app for a long time, so remember to back up.',
  clearData: 'Clear all data',
  clearHelp: 'Deletes all records and settings and starts over.',
  clearWarning: (summary) => [
    `This deletes all records (${summary}), your routine, goals and category names.`,
    'Only a backup can bring them back.',
    'Appearance and language also return to their defaults. Backups don’t include them.',
  ],
  clearBackupFirst: 'Back up first',
  clearConfirm: 'Clear everything',

  csvHeader: ['Date', 'Weekday', 'Start', 'End', 'Category', 'Hours'],
  backupErrors: {
    unreadable: 'The file is incomplete or isn’t a backup.',
    wrongApp: 'This isn’t a day-ribbon backup.',
    version: 'This backup is from a different version. Update the app first.',
    date: 'The backup has no date.',
    days: 'The backup contains invalid time records. Nothing was restored.',
    settings: 'The backup contains invalid settings. Nothing was restored.',
  },
}

const MESSAGES: Record<Language, Messages> = { zh, en }

export let language: Language = 'zh'
/** 目前語言的文字。切換時會整個換掉，所以要在用到時才讀，不要在模組最外層先取出來。 */
export let t: Messages = zh

/** 只換文字。畫面上的切換用 src/ui/language.ts，會一併儲存和重新顯示。 */
export function loadMessages(next: Language) {
  language = next
  t = MESSAGES[next]
}
