import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { backupFileName, clearAllData, createBackup, parseBackup, restoreBackup, type Backup } from '../data/backup'
import { toCsv } from '../data/csv'
import { getLastBackupAt, setLastBackupAt } from '../data/db'
import { calendarDate } from '../domain/date'
import { t } from '../i18n'
import { Modal } from './Modal'
import { shareFile } from './share'
import { usePersisted } from './usePersistentStorage'

const formatTime = (time?: number | null) =>
  time ? new Date(time).toLocaleString(t.locale, { dateStyle: 'medium', timeStyle: 'short' }) : t.never

type Area = 'backup' | 'export' | 'clear'

export function BackupSection() {
  const lastBackupAt = useLiveQuery(getLastBackupAt)
  // 先準備好內容，按下按鈕時才能立刻開分享選單
  const current = useLiveQuery(() => createBackup())
  const [incoming, setIncoming] = useState<Backup>()
  const [clearing, setClearing] = useState(false)
  // 結果顯示在按下按鈕的那一區，才不會落在畫面外
  const [message, setMessage] = useState<{ area: Area; text: string }>()
  const persisted = usePersisted()

  const attempt = async (action: () => Promise<string>, area: Area = 'backup') => {
    try {
      setMessage({ area, text: await action() })
    } catch (e) {
      setMessage({ area, text: t.failed(e instanceof Error ? e.message : String(e)) })
    }
  }
  const status = (area: Area) => <p role="status">{message?.area === area && message.text}</p>

  const backup = (area: Area) =>
    attempt(async () => {
      const now = new Date()
      const exportedAt = now.getTime()
      const file = new File([JSON.stringify({ ...current, exportedAt })], backupFileName(now), { type: 'text/plain' })
      const result = await shareFile(file)
      if (result === 'cancelled') return t.backupCancelled
      await setLastBackupAt(exportedAt)
      // 下載時瀏覽器自己會顯示，也無法得知是否取消，所以不顯示結果
      return result === 'downloaded' ? '' : t.backupSent
    }, area)

  const exportCsv = () =>
    attempt(async () => {
      const file = new File([toCsv(current!.days, current!.settings.names)], `day-ribbon-${calendarDate(new Date())}.csv`, { type: 'text/csv' })
      return { shared: t.exported, cancelled: t.exportCancelled, downloaded: '' }[await shareFile(file)]
    }, 'export')

  const describe = (b: Backup) => {
    // 換成不斷行的連字號，日期才不會拆成兩行
    const dates = b.days.map((d) => d.date.replaceAll('-', '\u2011')).sort()
    return dates.length ? t.dataSummary(dates.length, dates[0]!, dates.at(-1)!) : t.noRecords
  }

  return (
    <>
      <section>
        <h2>{t.backupTitle}</h2>
        <p className="note">
          {t.backupWarning.before}
          <strong>{t.backupWarning.strong}</strong>
        </p>
        <div className="card">
          <div className="setting-block">
            <h3>{t.backup}</h3>
            <p className="soft">{t.lastBackup(formatTime(lastBackupAt))}</p>
            <div className="data-actions">
              <button className="primary" disabled={!current} onClick={() => backup('backup')}>
                {t.backupNow}
              </button>
              <label className="file">
                {t.restoreFrom}
                <input
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = ''
                    if (file)
                      void attempt(async () => {
                        setIncoming(parseBackup(await file.text()))
                        return ''
                      })
                  }}
                />
              </label>
            </div>
            {status('backup')}
          </div>

          <div className="setting-block">
            <h3>{t.persistence}</h3>
            <p className="soft">{persisted ? t.persisted : t.notPersisted}</p>
          </div>

          <div className="setting-block">
            <div className="data-row">
              <div>
                <h3>{t.exportCsv}</h3>
                <p className="soft">{t.exportHelp}</p>
              </div>
              <button disabled={!current?.days.length} onClick={exportCsv}>
                {t.exportNow}
              </button>
            </div>
            {status('export')}
          </div>
        </div>
      </section>

      <section>
        <div className="card">
          <button
            className="link destructive"
            disabled={!current}
            onClick={() => {
              setMessage(undefined)
              setClearing(true)
            }}
          >
            {t.clearData}
          </button>
        </div>
        <p className="soft note">{t.clearHelp}</p>
      </section>

      {incoming && current && (
        <Modal label={t.restoreTitle} onClose={() => setIncoming(undefined)}>
          <h2>{t.restoreTitle}</h2>
          <p>{t.currentData(describe(current))}</p>
          <p>{t.backupData(describe(incoming), formatTime(incoming.exportedAt))}</p>
          <p>{t.restoreWarning}</p>
          <div className="dialog-actions">
            <button
              className="danger"
              onClick={() => {
                // 先關掉，成功或失敗的訊息才看得到
                setIncoming(undefined)
                void attempt(async () => {
                  await restoreBackup(incoming)
                  return t.restored
                })
              }}
            >
              {t.replace}
            </button>
            <button className="quiet" onClick={() => setIncoming(undefined)}>
              {t.cancel}
            </button>
          </div>
        </Modal>
      )}

      {clearing && current && (
        <Modal label={t.clearData} onClose={() => setClearing(false)}>
          <h2>{t.clearData}</h2>
          <ul>
            {t.clearWarning(describe(current)).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          <p className="soft">{t.lastBackup(formatTime(lastBackupAt))}</p>
          <div className="dialog-actions">
            <button className="primary" onClick={() => backup('clear')}>
              {t.clearBackupFirst}
            </button>
            <button
              className="danger"
              onClick={() =>
                attempt(async () => {
                  await clearAllData()
                  // 重新載入，畫面和外觀、語言才會一起回到初始狀態
                  location.reload()
                  return ''
                }, 'clear')
              }
            >
              {t.clearConfirm}
            </button>
            <button className="quiet" onClick={() => setClearing(false)}>
              {t.cancel}
            </button>
          </div>
          {status('clear')}
        </Modal>
      )}
    </>
  )
}
