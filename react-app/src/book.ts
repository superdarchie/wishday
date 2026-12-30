import { daysInMonth, type Birthday } from './birthdays.ts'

export const avatars = [
  'flower',
  'sun',
  'heart',
  'cloud',
  'leaf',
  'star',
  'orange',
  'moon',
] as const
export const maxBackupBytes = 5_000_000
export function serializeBook(people: Birthday[]) {
  const json = JSON.stringify(people)
  if (new Blob([json]).size > maxBackupBytes) throw new Error('The backup size limit is 5 MB.')
  return json
}

export const bookKey = 'wishday.birthdays.v1'
export const maxLength = { name: 80, note: 1000 }

export function validDate(month: number, day: number, today: Date, year?: number) {
  if (
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > daysInMonth(month, year)
  )
    return false
  if (year === undefined) return true
  return Number.isInteger(year) && year >= 1000 && new Date(year, month - 1, day) <= today
}

export function parseBook(data: string, today: Date): Birthday[] {
  const people = JSON.parse(data)
  if (!Array.isArray(people)) throw new Error('Expected a list of birthdays.')
  const ids = new Set<string>()
  return people.map((person) => {
    if (!person || typeof person !== 'object') throw new Error('Invalid birthday.')
    const { id, month, day, year, name, avatar, note } = person
    if (
      typeof id !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
      ids.has(id) ||
      !validDate(month, day, today, year) ||
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > maxLength.name ||
      !avatars.includes(avatar) ||
      (note !== undefined && (typeof note !== 'string' || note.length > maxLength.note))
    ) {
      throw new Error('Invalid birthday.')
    }
    ids.add(id)
    return { id, month, day, year, name: name.trim(), avatar, note }
  })
}

// Examples are generated separately from saved entries. They never enter a backup.
export function examples(today: Date): Birthday[] {
  const sample = (name: string, inDays: number, age: number, avatar: string, note?: string) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + inDays, 12)
    const year = date.getFullYear() - age
    return {
      id: 'example-' + avatar,
      name,
      avatar,
      note,
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getDate() <= daysInMonth(date.getMonth() + 1, year) ? year : undefined,
    }
  }
  return [
    sample('Maya Chen', 3, 28, 'star', 'Loves strawberry cake and old bookstores.'),
    sample('Leo Martin', 6, 30, 'flower'),
    sample('Sophie Kim', 12, 26, 'sun'),
    sample('Noah Brooks', 18, 29, 'cloud'),
    sample('Olivia Park', 23, 27, 'heart'),
    sample('Amir Patel', 34, 31, 'leaf'),
    sample('Ella Davis', 49, 25, 'orange'),
  ]
}

export function downloadFile(text: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
