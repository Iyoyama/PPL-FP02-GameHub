import { useContext } from 'react'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react'
import { ToastStateContext } from '../../context/ToastContext'
import useToast from '../../hooks/useToast'
import cn from '../../utils/cn'

const TYPES = {
  success: { icon: CircleCheck, color: 'text-[#34D399]', bar: 'bg-[#10B981]' },
  error: { icon: CircleX, color: 'text-[#F87171]', bar: 'bg-[#EF4444]' },
  warning: { icon: TriangleAlert, color: 'text-[#FBBF24]', bar: 'bg-[#F59E0B]' },
  info: { icon: Info, color: 'text-[#60A5FA]', bar: 'bg-[#3B82F6]' },
}

/** Renders active notifications. Mount once near the app root. */
export default function ToastViewport() {
  const toasts = useContext(ToastStateContext)
  const { dismiss } = useToast()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[200] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      {toasts.map((t) => {
        const conf = TYPES[t.type] ?? TYPES.info
        const Icon = conf.icon
        return (
          <div
            key={t.id}
            role="status"
            className="glass-strong glass-edge pointer-events-auto relative w-full animate-toast-in overflow-hidden rounded-2xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] sm:w-[380px]"
          >
            <div className="flex items-start gap-3 p-4 pr-3">
              <Icon className={cn('mt-0.5 size-5 shrink-0', conf.color)} />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-white">{t.title}</p>
                {t.description && <p className="mt-0.5 text-[13px] leading-snug text-white/60">{t.description}</p>}
              </div>
              {t.action && (
                <button
                  type="button"
                  onClick={() => {
                    t.action.onClick()
                    dismiss(t.id)
                  }}
                  className="shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-semibold text-[#F2A07D] transition hover:bg-white/[0.06]"
                >
                  {t.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Tutup notifikasi"
                className="grid size-7 shrink-0 place-items-center rounded-full text-white/40 transition hover:bg-white/[0.06] hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/[0.04]">
              <div
                className={cn('h-full origin-left opacity-70', conf.bar)}
                style={{ animation: `toast-progress ${t.duration}ms linear forwards` }}
              />
            </div>
          </div>
        )
      })}
      <style>{`@keyframes toast-progress { from { transform: scaleX(1) } to { transform: scaleX(0) } }`}</style>
    </div>
  )
}
