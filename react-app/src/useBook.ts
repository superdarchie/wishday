import { useEffect, useState } from 'react'
import type { Birthday } from './birthdays'
import { bookKey, parseBook, serializeBook } from './book'

function read() {
  try {
    const raw = localStorage.getItem(bookKey)
    return { people: raw === null ? null : parseBook(raw, new Date()), error: false }
  } catch {
    return { people: null, error: true }
  }
}

export function useBook(onExternalChange: () => void) {
  const [book, setBook] = useState(read)
  const [saveError, setError] = useState('')
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key === bookKey) {
        onExternalChange()
        setError('')
        setBook(read())
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [onExternalChange])

  function save(people: Birthday[]) {
    try {
      localStorage.setItem(bookKey, serializeBook(people))
      setBook({ people, error: false })
      setError('')
      return true
    } catch {
      setError('Couldn’t save on this device. Check browser storage and available space.')
      return false
    }
  }
  return { ...book, save, saveError, clearError: () => setError('') }
}

export function useToday() {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    let timer: number
    function refresh() {
      const now = new Date()
      setToday(now)
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      clearTimeout(timer)
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime() + 50)
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])
  return today
}
