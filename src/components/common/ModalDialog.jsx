import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import cn from '../../utils/cn'

const sizes = {
  sm: 'sm:max-w-[440px]',
  md: 'sm:max-w-[560px]',
  lg: 'sm:max-w-[760px]',
  xl: 'sm:max-w-[960px]',
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])'

export default function ModalDialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  size = 'md',
  className,
  bodyClassName,
  hideClose = false,
}) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return undefined
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current?.()
      }
      if (event.key === 'Tab' && panelRef.current) {
        const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null)
        if (nodes.length === 0) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const raf = requestAnimationFrame(() => {
      const autoFocus = panelRef.current?.querySelector('[data-autofocus]')
      ;(autoFocus ?? panelRef.current)?.focus()
    })

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-[#05070A]/72 backdrop-blur-[6px]" onClick={() => onCloseRef.current?.()} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'glass-strong glass-edge relative flex max-h-[92dvh] w-full animate-pop flex-col rounded-t-[24px] shadow-[0_40px_120px_-24px_rgba(0,0,0,0.85)] outline-none sm:rounded-[24px]',
          sizes[size],
          className,
        )}
      >
        {(title || !hideClose) && (
          <div className="flex items-start gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
            {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
            <div className="min-w-0 flex-1">
              {title && (
                <h2 id={titleId} className="text-[17px] font-semibold tracking-[-0.01em] text-white">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="mt-1 text-[13.5px] leading-relaxed text-white/55">
                  {description}
                </p>
              )}
            </div>
            {!hideClose && (
              <button
                type="button"
                onClick={() => onCloseRef.current?.()}
                className="-mr-1.5 -mt-1 grid size-9 shrink-0 place-items-center rounded-full text-white/50 transition hover:bg-white/[0.07] hover:text-white"
                aria-label="Tutup"
              >
                <X className="size-[18px]" />
              </button>
            )}
          </div>
        )}
        {children && <div className={cn('min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6', bodyClassName)}>{children}</div>}
        {footer && (
          <div className="flex flex-col-reverse gap-2.5 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
