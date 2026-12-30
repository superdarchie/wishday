import assert from 'node:assert/strict'
import { test } from 'vitest'
import {
  birthdayInYear,
  createCalendar,
  daysInMonth,
  nextBirthday,
  type Birthday,
} from '../src/birthdays.ts'

const alex: Birthday = { id: 'abc', name: 'Alex', month: 1, day: 1, year: 1990, avatar: 'sun' }
const leapDay: Birthday = { id: 'xyz', name: 'Bo', month: 2, day: 29, avatar: 'star' }

test('month lengths use Gregorian leap years and allow an unknown birth year', () => {
  assert.equal(daysInMonth(2), 29)
  assert.equal(daysInMonth(2, 1900), 28)
  assert.equal(daysInMonth(2, 2000), 29)
  assert.equal(daysInMonth(2, 2024), 29)
  assert.equal(daysInMonth(4), 30)
  assert.equal(daysInMonth(12), 31)
})

test('a birthday stays current until local midnight, then rolls to next year', () => {
  const birthday = { date: new Date(2024, 0, 1, 12), age: 34 }
  assert.deepEqual(nextBirthday(alex, new Date(2023, 11, 31, 23, 59)), { ...birthday, days: 1 })
  assert.deepEqual(nextBirthday(alex, new Date(2024, 0, 1, 23, 59)), { ...birthday, days: 0 })
  assert.deepEqual(nextBirthday(alex, new Date(2024, 0, 2)), {
    date: new Date(2025, 0, 1, 12),
    days: 365,
    age: 35,
  })
})

test('countdowns span daylight saving changes in whole days', () => {
  const spring = nextBirthday({ ...alex, month: 3, day: 11 }, new Date(2024, 2, 9, 23))
  const fall = nextBirthday({ ...alex, month: 11, day: 4 }, new Date(2024, 10, 2, 1))
  assert.equal(spring.days, 2)
  assert.equal(fall.days, 2)
})

test('February 29 falls on February 28 only outside leap years', () => {
  assert.deepEqual(nextBirthday(leapDay, new Date(2023, 1, 28, 16)), {
    date: new Date(2023, 1, 28, 12),
    days: 0,
    age: undefined,
  })
  assert.equal(nextBirthday(leapDay, new Date(2023, 2, 1)).date.getDate(), 29)
  assert.equal(nextBirthday(leapDay, new Date(2024, 1, 28)).days, 1)
  assert.equal(nextBirthday(leapDay, new Date(2024, 2, 1)).date.getDate(), 28)
})

test('exports one yearly event per person, with local start times and two alerts', () => {
  const now = new Date('2024-07-12T12:27:45.456Z')
  const calendar = createCalendar([{ ...alex, note: 'Private' }, leapDay], 7, now)
  const lines = calendar.split('\r\n')
  assert.equal(lines[0], 'BEGIN:VCALENDAR')
  assert.equal(lines.at(-2), 'END:VCALENDAR')
  assert.equal(lines.filter((line) => line === 'BEGIN:VEVENT').length, 2)
  assert.ok(lines.includes('DTSTAMP:20240712T122745Z'))
  assert.ok(lines.includes('DTSTART:20250101T090000'))
  assert.ok(lines.includes('DTSTART:20250228T090000'))
  assert.ok(lines.includes('RRULE:FREQ=YEARLY;BYMONTH=1;BYMONTHDAY=1'))
  assert.ok(lines.includes('RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1'))
  assert.equal(lines.filter((line) => line === 'TRIGGER:PT0S').length, 2)
  assert.equal(lines.filter((line) => line === 'TRIGGER:-P7D').length, 2)
  assert.doesNotMatch(calendar, /1990|Private/)
  const one = createCalendar([alex], 0, new Date(2024, 11, 31))
  assert.equal(one.match(/BEGIN:VALARM/g)?.length, 1)
  assert.equal(one.match(/UID:.*/)?.[0], calendar.match(/UID:.*/)?.[0])
})

test('escapes calendar text and folds long Unicode names at UTF-8 boundaries', () => {
  const name = 'A;B,C\\D\r\nEND:VEVENT\n' + '🎈朝'.repeat(30)
  const calendar = createCalendar([{ ...alex, name }], 0, new Date())
  for (const line of calendar.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75)
  assert.equal(calendar.split('\r\n').filter((line) => line === 'END:VEVENT').length, 1)
  const unfolded = Buffer.from(calendar).toString().replaceAll('\r\n ', '')
  assert.ok(
    unfolded.includes('SUMMARY:A\\;B\\,C\\\\D\\nEND:VEVENT\\n' + '🎈朝'.repeat(30) + '’s birthday'),
  )
})

test('browsing another year shows its age and leap date', () => {
  const shown = birthdayInYear({ ...leapDay, year: 2000 }, new Date(2027, 0, 1), 2028)
  assert.equal(shown.age, 28)
  assert.equal(shown.date.getDate(), 29)
  assert.equal(shown.days, 424)
})
