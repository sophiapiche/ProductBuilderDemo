import { useState, useEffect, useRef } from 'react'

/**
 * Sync React state with localStorage.
 * Debounces writes to avoid thrashing on rapid updates.
 */
export function useLocalStorage<T>(
  key: string,
  defaultValue: T,
): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      if (stored) return JSON.parse(stored) as T
    } catch {
      // Corrupted data — fall through to default
    }
    return defaultValue
  })

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced write to localStorage
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Storage full or blocked — silently ignore
      }
    }, 300)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [key, value])

  const clear = () => {
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore
    }
    setValue(defaultValue)
  }

  return [value, setValue, clear]
}
