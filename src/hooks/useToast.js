import { useContext } from 'react'
import { ToastContext } from '../context/ToastContext'

/** Returns { toast, dismiss } where toast({ type, title, description, action }) shows a notification. */
export default function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
