export interface Birthday {
  id: string
  name: string
  month: number
  day: number
  year?: number
  note?: string
  avatar: string
}

// Months are 1–12. Without a birth year, allow February 29.
export function daysInMonth(month: number, year = 2000): number {
  if (month === 2) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
    return leap ? 29 : 28
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

// Count local calendar dates, even when daylight saving changes the day's length.
function calendarDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

export function birthdayInYear(person: Birthday, today: Date, shownYear: number) {
  const { month, day, year } = person
  const date = new Date(shownYear, month - 1, Math.min(day, daysInMonth(month, shownYear)), 12)
  const start = calendarDay(today)

  return {
    date,
    days: calendarDay(date) - start,
    age: year === undefined ? undefined : date.getFullYear() - year,
  }
}

export function nextBirthday(person: Birthday, today: Date) {
  const thisYear = birthdayInYear(person, today, today.getFullYear())
  return thisYear.days < 0 ? birthdayInYear(person, today, today.getFullYear() + 1) : thisYear
}

function escapeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[\\;,]/g, '\\$&')
    .replace(/\r\n?|\n/g, '\\n')
}

// RFC 5545 folds at 75 octets, counting the continuation space. Keep each
// Unicode code point intact so calendar importers can decode the file as UTF-8.
const encoder = new TextEncoder()
function foldLine(line: string): string {
  if (encoder.encode(line).length <= 75) return line
  let result = ''
  let length = 0
  for (const character of line) {
    const size = encoder.encode(character).length
    if (length + size > 75) {
      result += '\r\n '
      length = 1
    }
    result += character
    length += size
  }
  return result
}

export function createCalendar(people: Birthday[], daysBefore: number, today: Date): string {
  const stamp = today.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wishday//Birthdays//EN']
  for (const person of people) {
    const { date } = nextBirthday(person, today)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const title = escapeText(`${person.name}’s birthday`)
    // The last day of February matches our leap-day policy in every year.
    const monthDay = person.month === 2 && person.day === 29 ? -1 : person.day
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeText(person.id)}@wishday.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date.getFullYear()}${month}${day}T090000`,
      'DURATION:PT15M',
      'TRANSP:TRANSPARENT',
      `RRULE:FREQ=YEARLY;BYMONTH=${person.month};BYMONTHDAY=${monthDay}`,
      `SUMMARY:${title}`,
    )
    const triggers = ['PT0S']
    if (Number.isSafeInteger(daysBefore) && daysBefore > 0) triggers.push(`-P${daysBefore}D`)
    for (const trigger of triggers) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `TRIGGER:${trigger}`,
        `DESCRIPTION:${title}`,
        'END:VALARM',
      )
    }
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}
