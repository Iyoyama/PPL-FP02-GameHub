import { useCallback, useEffect, useState } from 'react'

export const STORAGE_PREFIX = 'gamehub:v9:'

function read(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw != null) return JSON.parse(raw)
  } catch {
    // ignore malformed or unavailable storage
  }
  return typeof initialValue === 'function' ? initialValue() : initialValue
}

/** useState that persists to localStorage and syncs across tabs. */
export default function useLocalStorage(key, initialValue) {
  const storageKey = STORAGE_PREFIX + key
  const [value, setValue] = useState(() => read(storageKey, initialValue))

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {
      // storage full or blocked — keep in-memory state
    }
  }, [storageKey, value])

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== storageKey || event.newValue == null) return
      try {
        setValue(JSON.parse(event.newValue))
      } catch {
        // ignore
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [storageKey])

  return [value, setValue]
}

export function useResetDemoData() {
  return useCallback(() => {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => window.localStorage.removeItem(k))
    window.location.assign(import.meta.env.BASE_URL || '/')
  }, [])
}
