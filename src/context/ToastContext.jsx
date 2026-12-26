import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'

export const ToastContext = createContext(null)
export const ToastStateContext = createContext([])

let counter = 0

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) clearTimeout(timer)
    timers.current.delete(id)
  }, [])

  const toast = useCallback(
    ({ type = 'success', title, description, action, duration = 3800 }) => {
      counter += 1
      const id = `toast-${counter}`
      setToasts((list) => [...list.slice(-3), { id, type, title, description, action, duration }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      )
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => clearTimeout(t))
  }, [])

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={api}>
      <ToastStateContext.Provider value={toasts}>{children}</ToastStateContext.Provider>
    </ToastContext.Provider>
  )
}
