import { useState, type FormEvent } from 'react'
import { ChevronDown, Trash2 } from 'lucide-react'
import { Avatar } from './Avatar'
import { daysInMonth, type Birthday } from './birthdays'
import { avatars, maxLength, validDate } from './book'

const months = Array.from({ length: 12 }, (_, i) =>
  new Date(2000, i, 1).toLocaleString('en-US', { month: 'long' }),
)

interface EditorProps {
  person?: Birthday
  examples: boolean
  today: Date
  save: (person: Birthday) => void
  remove: () => void
}

export function Editor({ person, examples, today, save, remove }: EditorProps) {
  const [name, setName] = useState(person?.name ?? '')
  const [month, setMonth] = useState(person?.month ?? 0)
  const [day, setDay] = useState(person?.day ?? 0)
  const [year, setYear] = useState(person?.year?.toString() ?? '')
  const [note, setNote] = useState(person?.note ?? '')
  const [avatar, setAvatar] = useState(person?.avatar ?? avatars[0])
  const [error, setError] = useState('')
  function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return setError('Enter a name.')
    const birthYear = year ? Number(year) : undefined
    if (!validDate(month, day, today, birthYear)) {
      return setError(
        'Check the birthday. Use a valid date and leave the year blank if you’re unsure.',
      )
    }
    save({
      id:
        person && !examples
          ? person.id
          : Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
              byte.toString(16).padStart(2, '0'),
            ).join(''),
      name: name.trim(),
      month,
      day,
      year: birthYear,
      note: note.trim() || undefined,
      avatar,
    })
  }
  return (
    <form onSubmit={submit} className="editor">
      <label>
        Name
        <input
          placeholder="Friend’s name"
          value={name}
          autoComplete="off"
          autoCapitalize="words"
          onChange={(e) => setName(e.target.value)}
          maxLength={maxLength.name}
          required
        />
      </label>
      <fieldset>
        <legend>Birthday</legend>
        <div className="date-fields">
          <div className="select">
            <select
              aria-label="Month"
              required
              value={month || ''}
              onChange={(e) => {
                const value = Number(e.target.value)
                if (day > daysInMonth(value)) setDay(0)
                setMonth(value)
              }}
            >
              <option value="" disabled>
                Month
              </option>
              {months.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown size={17} />
          </div>
          <div className="select">
            <select
              aria-label="Day"
              required
              value={day || ''}
              onChange={(e) => setDay(Number(e.target.value))}
            >
              <option value="" disabled>
                Day
              </option>
              {Array.from({ length: daysInMonth(month) }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
            <ChevronDown size={17} />
          </div>
          <input
            inputMode="numeric"
            aria-label="Year (optional)"
            maxLength={4}
            placeholder="Year"
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
          />
        </div>
        <p className="hint">
          {month === 2 && day === 29
            ? 'In other years we’ll celebrate on February 28.'
            : 'Year is optional.'}
        </p>
      </fieldset>
      <fieldset>
        <legend>Pick a sticker</legend>
        <div className="stickers">
          {avatars.map((kind) => (
            <button
              type="button"
              key={kind}
              aria-label={kind}
              aria-pressed={kind === avatar}
              onClick={() => setAvatar(kind)}
            >
              <Avatar kind={kind} />
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        Notes <span className="optional">(optional)</span>
        <textarea
          rows={2}
          value={note}
          maxLength={maxLength.note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Gift ideas, favorite cake…"
        />
      </label>
      {examples && <p className="hint">Saving your first birthday clears the examples.</p>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" type="submit">
        {person && !examples ? 'Save changes' : 'Save birthday'}
      </button>
      {person && !examples && (
        <button className="link danger" type="button" onClick={remove}>
          <Trash2 size={17} /> Delete birthday
        </button>
      )}
    </form>
  )
}
