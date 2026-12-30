import { useRef, useState, type ChangeEvent } from 'react'
import { Bell, ChevronRight, Download, Smartphone, Upload } from 'lucide-react'
import type { Birthday } from './birthdays'
import { downloadFile, parseBook, maxBackupBytes, serializeBook } from './book'

interface SettingsProps {
  people: Birthday[]
  reminders: () => void
  restore: (people: Birthday[]) => void
}

export function Settings({ people, reminders, restore }: SettingsProps) {
  const file = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const data = e.target.files?.[0]
    e.target.value = ''
    if (!data) return
    try {
      if (data.size > maxBackupBytes) throw new Error()
      const items = parseBook(await data.text(), new Date())
      if (!items.length) throw new Error()
      restore(items)
    } catch {
      setError('Choose a valid Wishday backup (.json) up to 5 MB with at least one birthday.')
    }
  }
  return (
    <div className="preferences">
      <p>
        Birthdays and notes stay in this browser. Save a backup before changing devices or clearing
        your browser data.
      </p>
      <div className="actions">
        {people.length > 0 && (
          <>
            <button onClick={reminders}>
              <Bell size={21} />
              Calendar reminders
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() =>
                downloadFile(serializeBook(people), 'wishday-backup.json', 'application/json')
              }
            >
              <Download size={21} />
              Save backup
              <ChevronRight size={18} />
            </button>
          </>
        )}
        <button onClick={() => file.current?.click()}>
          <Upload size={21} />
          Restore backup
          <ChevronRight size={18} />
        </button>
        <input type="file" ref={file} hidden accept="application/json,.json" onChange={readFile} />
      </div>
      {error && <p role="alert">{error}</p>}
      <p className="hint">Backups include your private notes. Store them somewhere safe.</p>
      <h3>
        <Smartphone size={20} />
        Add to Home Screen
      </h3>
      <p>
        On iPhone, open Wishday in Safari and tap Share, then Add to Home Screen. On Android, use
        Chrome’s menu and choose Install app or Add to Home screen.
      </p>
      <p className="hint">
        Add it before entering birthdays. Some phones use separate storage for installed apps.
      </p>
    </div>
  )
}
