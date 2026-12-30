import { useState } from 'react'
import { CalendarPlus, Check, ChevronDown, Download, Share } from 'lucide-react'
import { createCalendar, type Birthday } from './birthdays'
import { downloadFile } from './book'

export function CalendarExport({ people, close }: { people: Birthday[]; close: () => void }) {
  const [advance, setAdvance] = useState(1)
  const [exported, setExported] = useState(false)
  const [sharingFailed, setSharingFailed] = useState(false)
  const name = 'wishday.ics'
  const calendar = createCalendar(people, advance, new Date())
  const file = new File([calendar], name, { type: 'text/calendar' })
  const canShare = navigator.canShare?.({ files: [file] }) && !sharingFailed
  async function share() {
    try {
      await navigator.share({ files: [file] })
      setExported(true)
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setSharingFailed(true)
    }
  }
  return (
    <div className="export">
      <p>
        Get a yearly reminder at 9 am on{' '}
        {people.length > 1 ? `all ${people.length} birthdays` : 'this birthday'}.
      </p>
      <label>
        Extra reminder
        <div className="select">
          <select value={advance} onChange={(e) => setAdvance(Number(e.target.value))}>
            <option value={0}>None</option>
            <option value={1}>1 day before</option>
            <option value={3}>3 days before</option>
            <option value={7}>1 week before</option>
          </select>
          <ChevronDown size={19} />
        </div>
      </label>
      <div className="callout">
        <CalendarPlus size={21} />
        <span>
          Open the file in your calendar, save the events and check the alerts. Some apps skip
          imported alerts.
        </span>
      </div>
      <p className="hint">
        Includes names and dates only. Calendar events are separate copies. Edits and deletions here
        won’t update them.
      </p>
      <button
        className="primary"
        onClick={() => {
          downloadFile(calendar, name, 'text/calendar;charset=utf-8')
          setExported(true)
        }}
      >
        <Download size={19} />
        Download calendar file
      </button>
      {canShare && (
        <button className="secondary" onClick={share}>
          <Share size={18} />
          Share calendar file
        </button>
      )}
      {sharingFailed && (
        <p role="alert">Sharing isn’t supported here. Download the calendar file instead.</p>
      )}
      {exported && (
        <button className="link" onClick={close}>
          <Check size={18} />
          Done
        </button>
      )}
    </div>
  )
}
