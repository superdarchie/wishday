import { test } from 'vitest'
import assert from 'node:assert/strict'
import { parseBook, validDate, examples, serializeBook } from '../src/book.ts'

const today = new Date(2026, 11, 30, 0)
const person = {
  name: 'Lucía',
  avatar: 'sun',
  day: 29,
  month: 2,
  year: 2000,
  id: 'a',
  note: 'Lilies',
}

test('dates need no year, but invalid or future dates fail', () => {
  assert.equal(validDate(2, 29, today), true)
  assert.equal(validDate(2, 29, today, 2001), false)
  assert.equal(validDate(12, 31, today, 2026), false)
  assert.equal(validDate(12, 30, today, 2026), true)
  assert.equal(validDate(4, 31, today), false)
})

test('backups round trip with the original ID and notes', () => {
  assert.deepEqual(parseBook(serializeBook([person]), today), [person])
  assert.deepEqual(parseBook('[]', today), [])
})

test('rejects the whole file if a single entry is malformed', () => {
  for (const bad of [
    { id: 'a' },
    { avatar: '' },
    { avatar: 'unlisted' },
    { day: 0 },
    { month: 13 },
    { name: ' ' },
    { id: 'b\n' },
    { note: {} },
    { year: 1999 },
  ]) {
    assert.throws(() => parseBook(JSON.stringify([person, { ...person, id: 'b', ...bad }]), today))
  }
  for (const bad of ['{', 'false', 'null', '[null]', '[{"id":"unsafe"}]'])
    assert.throws(() => parseBook(bad, today))
})

test('examples cross the end of the year', () => {
  const [first] = examples(today)
  assert.equal(first.month, 1)
  assert.equal(first.day, 2)
  assert.equal(first.year, 1999)
})

test('large notes use the byte limit of the restore screen', () => {
  const item = { ...person, note: '語'.repeat(1000) }
  assert.throws(() => serializeBook(Array(1700).fill(item)), /5 MB/)
})

test('an example landing on leap day remains editable with a valid birthday', () => {
  const today = new Date(2028, 1, 23)
  const example = examples(today)[1]
  assert.equal(example.day, 29)
  assert.equal(validDate(example.month, example.day, today, example.year), true)
})
