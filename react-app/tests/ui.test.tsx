// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'
import { bookKey } from '../src/book'

// jsdom has no native modal implementation. Exercise panel content and state.
beforeEach(() => {
  localStorage.clear()
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const saved = () => JSON.parse(localStorage.getItem(bookKey) ?? 'null')
const person = { id: 'p', name: 'Nina', month: 2, day: 29, avatar: 'leaf' }

test('save, reload, search, edit and remove a birthday without retaining examples', async () => {
  const user = userEvent.setup()
  const { unmount } = render(<App />)
  expect(screen.getByText('Maya Chen')).toBeTruthy()
  await user.click(button('Add birthday'))
  await user.type(screen.getByLabelText('Name'), 'Nina')
  await user.selectOptions(screen.getByLabelText('Month'), '2')
  await user.selectOptions(screen.getByLabelText('Day'), '29')
  await user.type(screen.getByLabelText('Year (optional)'), '2001')
  await user.click(button('Save birthday'))
  expect(screen.getByRole('alert').textContent).toContain('Check the birthday')
  expect(saved()).toBeNull()
  await user.clear(screen.getByLabelText('Year (optional)'))
  await user.click(button('leaf'))
  await user.click(button('Save birthday'))
  expect(screen.getByText('Birthday saved')).toBeTruthy()
  expect(saved()).toMatchObject([{ name: 'Nina', month: 2, day: 29, avatar: 'leaf' }])
  unmount()
  render(<App />)
  expect(screen.queryByText('Maya Chen')).toBeNull()
  await user.click(button('Search birthdays'))
  await user.type(screen.getByLabelText('Search by name'), 'anna')
  expect(screen.getByText('No birthdays match your search.')).toBeTruthy()
  await user.click(button('Close search'))
  await user.click(button(/Nina/))
  await user.click(button('Edit birthday'))
  await user.type(screen.getByLabelText('Name'), ' Jones')
  await user.click(button('Save changes'))
  expect(saved()[0].name).toBe('Nina Jones')
  await user.click(button('Done'))
  await user.click(button(/Nina Jones/))
  await user.click(button('Edit birthday'))
  await user.click(button('Delete birthday'))
  await user.click(button('Delete birthday'))
  expect(saved()).toEqual([])
  expect(screen.getByText('Make a wish!')).toBeTruthy()
})

test('another tab clearing the book invalidates an open delete confirmation', async () => {
  localStorage.setItem(bookKey, JSON.stringify([person]))
  const user = userEvent.setup()
  render(<App />)
  await user.click(button(/Nina/))
  await user.click(button('Edit birthday'))
  await user.click(button('Delete birthday'))
  localStorage.clear()
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
  })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(saved()).toBeNull()
})

test('calendar view, calendar file and restore with explicit confirmation', async () => {
  const now = new Date()
  localStorage.setItem(
    bookKey,
    JSON.stringify([{ ...person, month: now.getMonth() + 1, day: now.getDate() }]),
  )
  const user = userEvent.setup()
  render(<App />)
  await user.click(button('Calendar view'))
  await user.click(button(/, 1 birthday$/))
  await user.click(button(/^Nina.*Today/))
  await user.click(button('Calendar reminders'))
  expect(screen.getByText(/Nina ·/)).toBeTruthy()
  expect(screen.getByText(/Your calendar handles alerts/)).toBeTruthy()
  await user.selectOptions(screen.getByLabelText('Extra reminder'), '7')
  const url = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:event')
  const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  await user.click(button('Download calendar file'))
  expect(download).toHaveBeenCalledOnce()
  const file = url.mock.calls[0][0] as Blob
  expect(await file.text()).toContain('TRIGGER:-P7D')
  await user.click(button('Done'))
  await user.click(button('Settings'))
  const input = document.querySelector('input[type=file]') as HTMLInputElement
  const backup = (data: string) => new File([data], 'backup.json', { type: 'application/json' })
  await user.upload(input, backup('[{}]'))
  expect(await screen.findByRole('alert')).toBeTruthy()
  await user.upload(input, backup(JSON.stringify([{ ...person, name: 'Evan' }])))
  await screen.findByText('Restore backup?')
  expect(saved()[0].name).toBe('Nina')
  await user.click(button('Replace list'))
  expect(saved()[0].name).toBe('Evan')
})
