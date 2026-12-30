import { CalendarDays, ChevronLeft, ChevronRight, Clock3, List, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from './Avatar'
import { birthdayInYear, daysInMonth, nextBirthday, type Birthday } from './birthdays'

type Entry = Birthday & ReturnType<typeof nextBirthday>
type Select = (person: Birthday) => void
const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', options)
const short = format({ month: 'long', day: 'numeric' })
const full = format({ weekday: 'long', month: 'long', day: 'numeric' })
const monthTitle = format({ month: 'long', year: 'numeric' })

export function countdown(days: number) {
  if (days < 0) return days === -1 ? 'Yesterday' : `${-days} days ago`
  return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`
}

export function When({ entry, long = false }: { entry: Entry; long?: boolean }) {
  const { date, age, days } = entry
  return (
    <span className="when">
      <span>{(long ? full : short).format(date)}</span>
      {age !== undefined && (
        <span className="age">
          {age === 0
            ? days === 0
              ? 'Born today'
              : 'Born'
            : `${days === 0 ? 'Turns' : days < 0 ? 'Turned' : 'Turning'} ${age}`}
        </span>
      )}
    </span>
  )
}

function Hero({ next, onClick }: { next?: Entry; onClick: () => void }) {
  return (
    <button className="hero" onClick={onClick}>
      <span className="hero-copy">
        <span className="eyebrow">
          <svg
            viewBox="0 0 22 22"
            width="21"
            height="21"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.6"
            aria-hidden="true"
          >
            <path d="m2 4 8 7M14 2l1 6M2 16l6-1" />
          </svg>
          {next ? (next.days === 0 ? 'Birthday today' : 'Next birthday') : 'Your birthday book'}
        </span>
        <span className={`display hero-title${(next?.name.length ?? 0) > 16 ? ' longer' : ''}`}>
          {next ? next.name : 'Make a wish!'}
        </span>
        {next ? (
          <>
            <When entry={next} long />
            <span className="countdown">
              <Clock3 size={18} strokeWidth={2.4} />
              {countdown(next.days)}
              <ChevronRight size={17} strokeWidth={2.4} />
            </span>
          </>
        ) : (
          <span className="empty-intro">Add a birthday to start the countdown.</span>
        )}
      </span>
      <img className="cake" alt="" src="/cake.svg" />
    </button>
  )
}

function Rows({ entries, select }: { entries: Entry[]; select: Select }) {
  return (
    <ul className="rows">
      {entries.map((entry) => (
        <li key={entry.id}>
          <button className="person" onClick={() => select(entry)}>
            <Avatar kind={entry.avatar} />
            <span className="who">
              <strong>{entry.name}</strong>
              <When entry={entry} />
            </span>
            <span className={entry.days >= 0 && entry.days <= 1 ? 'soon' : ''}>
              {countdown(entry.days)}
            </span>
            <ChevronRight size={19} strokeWidth={2.2} />
          </button>
        </li>
      ))}
    </ul>
  )
}

function Month({ entries, today, select }: { entries: Entry[]; today: Date; select: Select }) {
  const [offset, setOffset] = useState(0)
  const [selection, setSelected] = useState<number>()
  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const currentMonth = first.getMonth() + 1
  const year = first.getFullYear()
  const total = daysInMonth(currentMonth, year)
  const selected = selection && selection <= total ? selection : undefined
  const monthly = entries
    .filter((p) => p.month === currentMonth && (!p.year || p.year <= year))
    .map((p) => ({ ...p, ...birthdayInYear(p, today, year) }))
    .sort((a, b) => a.day - b.day)
  const forDay = (day: number) => monthly.filter((p) => Math.min(p.day, total) === day)
  const results = selected ? forDay(selected) : monthly
  function move(amount: number) {
    setOffset(offset + amount)
    setSelected(undefined)
  }
  return (
    <section className="month">
      <div className="month-title">
        <button className="icon" aria-label="Previous month" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <h3 aria-live="polite">{monthTitle.format(first)}</h3>
        <button className="icon" aria-label="Next month" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="grid">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
          <span key={w}>{w}</span>
        ))}
        {Array.from({ length: total }, (_, i) => {
          const day = i + 1
          const group = forDay(day)
          return (
            <button
              key={day}
              style={i ? undefined : { gridColumnStart: first.getDay() + 1 }}
              className={offset === 0 && today.getDate() === day ? 'today' : undefined}
              aria-label={`${short.format(new Date(year, currentMonth - 1, day))}, ${group.length} ${group.length === 1 ? 'birthday' : 'birthdays'}`}
              aria-pressed={selected === day}
              onClick={() => setSelected(selected === day ? undefined : day)}
            >
              {day}
              {group.length > 0 && (
                <span className="marks">
                  {group.slice(0, 3).map((p) => (
                    <i key={p.id} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="month-actions">
        {selected && (
          <button className="link" onClick={() => setSelected(undefined)}>
            Show whole month
          </button>
        )}
        {offset !== 0 && (
          <button className="link" onClick={() => move(-offset)}>
            Back to today
          </button>
        )}
      </div>
      {results.length ? (
        <Rows entries={results} select={select} />
      ) : (
        <p className="empty">No birthdays {selected ? 'on this day' : 'this month'}.</p>
      )}
    </section>
  )
}

export function Agenda({
  people,
  today,
  select,
  add,
}: {
  people: Birthday[]
  today: Date
  select: Select
  add: () => void
}) {
  const [calendar, setCalendar] = useState(false)
  const [search, setSearch] = useState<string>()
  const entries = people
    .map((person) => ({ ...person, ...nextBirthday(person, today) }))
    .sort((a, b) => a.days - b.days || a.name.localeCompare(b.name))
  const next = entries[0]
  const shown =
    search === undefined
      ? entries.slice(1)
      : entries.filter((p) =>
          p.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
        )
  return (
    <>
      <Hero next={next} onClick={() => (next ? select(next) : add())} />
      {next && (
        <>
          <div className="toolbar">
            <h2 className="display">
              {calendar ? 'Calendar' : search !== undefined ? 'Birthdays' : 'Coming up'}
            </h2>
            <button
              className="icon"
              aria-label="Search birthdays"
              aria-expanded={search !== undefined}
              onClick={() => {
                setSearch(search === undefined ? '' : undefined)
                setCalendar(false)
              }}
            >
              <Search size={22} />
            </button>
            <div className="switch" role="group" aria-label="Birthday view">
              <button
                aria-label="List view"
                aria-pressed={!calendar}
                onClick={() => {
                  setCalendar(false)
                  setSearch(undefined)
                }}
              >
                <List size={21} />
              </button>
              <button
                aria-label="Calendar view"
                aria-pressed={calendar}
                onClick={() => {
                  setCalendar(true)
                  setSearch(undefined)
                }}
              >
                <CalendarDays size={20} />
              </button>
            </div>
          </div>
          {search !== undefined && (
            <div className="searchbox">
              <Search size={20} />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearch(undefined)
                }}
                placeholder="Search by name"
                aria-label="Search by name"
              />
              <button
                className="icon"
                aria-label="Close search"
                onClick={() => setSearch(undefined)}
              >
                <X size={20} />
              </button>
            </div>
          )}
          {calendar ? (
            <Month entries={entries} select={select} today={today} />
          ) : shown.length ? (
            <Rows entries={shown} select={select} />
          ) : search !== undefined ? (
            <p className="empty">No birthdays match your search.</p>
          ) : (
            <button className="add-more" onClick={add}>
              + Add another birthday
            </button>
          )}
        </>
      )}
    </>
  )
}
