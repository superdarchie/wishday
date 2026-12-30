import { useCallback, useState } from 'react'
import { Bell, Pencil, Plus, Settings as Gear, Trash2 } from 'lucide-react'
import { nextBirthday, type Birthday } from './birthdays'
import { useBook, useToday } from './useBook'
import { examples } from './book'
import { Agenda, countdown, When } from './Agenda'
import { Avatar } from './Avatar'
import { CalendarExport } from './CalendarExport'
import { Editor } from './Editor'
import { Settings } from './Settings'
import { Sheet } from './Sheet'
import './App.css'

type Panel =
  | { title: 'Settings' | 'Add birthday' }
  | {
      title: 'Birthday' | 'Birthday saved' | 'Edit birthday' | 'Delete birthday?'
      person: Birthday
    }
  | { title: 'Restore backup?' | 'Calendar reminders'; people: Birthday[] }

function App() {
  const today = useToday()
  const [panel, setPanel] = useState<Panel>()
  const dismiss = useCallback(() => setPanel(undefined), [])
  const { people, error, save, saveError, clearError } = useBook(dismiss)
  const demo = people === null
  const entries = people ?? examples(today)
  const person = panel && 'person' in panel ? panel.person : undefined
  const entry = person && { ...person, ...nextBirthday(person, today) }
  const open = (next?: Panel) => {
    clearError()
    setPanel(next)
  }
  const close = () => open()
  const add = () => open({ title: 'Add birthday' })
  const reminders = (people: Birthday[]) => open({ title: 'Calendar reminders', people })
  function saveBirthday(item: Birthday) {
    const existing = people?.some((p) => p.id === item.id)
    if (panel?.title === 'Edit birthday' && !demo && !existing) return close()
    const updated = existing
      ? people!.map((p) => (p.id === item.id ? item : p))
      : [...(people ?? []), item]
    if (save(updated)) open({ title: 'Birthday saved', person: item })
  }
  return (
    <div className="book">
      <header>
        <h1 className="display">
          <img src="/star.svg" alt="" />
          Wishday
        </h1>
        {!error && (
          <>
            <button
              className="icon"
              aria-label="Settings"
              onClick={() => open({ title: 'Settings' })}
            >
              <Gear size={23} />
            </button>
            <button className="primary" onClick={add}>
              <Plus size={20} strokeWidth={2.6} />
              Add birthday
            </button>
          </>
        )}
      </header>
      <main>
        {error ? (
          <div role="alert">
            We couldn’t read your saved birthdays. Check browser storage and reload. Your data
            hasn’t been overwritten.
          </div>
        ) : (
          <>
            <Agenda
              today={today}
              people={entries}
              add={add}
              select={(person) => open({ title: 'Birthday', person })}
            />
            {demo && (
              <aside>
                Showing examples until you add a birthday.{' '}
                <button className="link" onClick={() => save([])}>
                  Clear examples
                </button>
              </aside>
            )}
            {!panel && saveError && <p role="alert">{saveError}</p>}
          </>
        )}
      </main>
      {panel && (
        <Sheet title={panel.title} close={close} key={panel.title}>
          {panel.title === 'Settings' && (
            <Settings
              people={people ?? []}
              reminders={() => reminders(people ?? [])}
              restore={(people) => open({ title: 'Restore backup?', people })}
            />
          )}
          {(panel.title === 'Add birthday' || panel.title === 'Edit birthday') && (
            <Editor
              person={person}
              examples={demo}
              today={today}
              save={saveBirthday}
              remove={() => person && open({ title: 'Delete birthday?', person })}
            />
          )}
          {(panel.title === 'Birthday' || panel.title === 'Birthday saved') && entry && person && (
            <div className="details">
              <Avatar kind={person.avatar} />
              <h3 className="display">{person.name}</h3>
              <span className="hint">Next birthday</span>
              <When entry={entry} long />
              <span className="countdown">{countdown(entry.days)}</span>
              {person.day === 29 && person.month === 2 && (
                <p className="hint">Born February 29. Celebrated on February 28 in other years.</p>
              )}
              {person.note && <p className="note">{person.note}</p>}
              {demo && (
                <p className="hint">
                  This is an example. Adding your first birthday will clear all examples.
                </p>
              )}
              {panel.title === 'Birthday saved' && (
                <p className="hint">
                  Saved on this device. Add a calendar reminder to get alerts. If you already
                  imported this birthday, update it in your calendar.
                </p>
              )}
              <button className="primary" onClick={() => reminders([person])}>
                <Bell size={19} />
                Calendar reminders
              </button>
              {panel.title === 'Birthday saved' ? (
                <button className="link" onClick={close}>
                  Done
                </button>
              ) : (
                <button className="link" onClick={() => open({ title: 'Edit birthday', person })}>
                  <Pencil size={17} />
                  {demo ? 'Use as a starting point' : 'Edit birthday'}
                </button>
              )}
            </div>
          )}
          {panel.title === 'Calendar reminders' && (
            <CalendarExport close={close} people={panel.people} />
          )}
          {panel.title === 'Restore backup?' && (
            <div className="confirm">
              <p>
                Replace the current list on this device with {panel.people.length}{' '}
                {panel.people.length === 1 ? 'birthday' : 'birthdays'} from the backup? This can’t
                be undone.
              </p>
              <button
                className="primary"
                onClick={() => {
                  if (save(panel.people)) close()
                }}
              >
                Replace list
              </button>
              <button className="link" onClick={close}>
                Cancel
              </button>
            </div>
          )}
          {panel.title === 'Delete birthday?' && (
            <div className="confirm">
              <p>
                Remove {panel.person.name} and their notes from Wishday? Any reminders you imported
                will stay in your calendar.
              </p>
              <button
                className="primary delete"
                onClick={() => {
                  if (people && save(people.filter((p) => p.id !== panel.person.id))) close()
                }}
              >
                <Trash2 size={18} />
                Delete birthday
              </button>
              <button className="link" onClick={close}>
                Cancel
              </button>
            </div>
          )}
          {saveError && <p role="alert">{saveError}</p>}
        </Sheet>
      )}
    </div>
  )
}

export default App
