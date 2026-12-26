import { useId } from 'react'
import { CircleAlert } from 'lucide-react'
import cn from '../../utils/cn'

export const fieldClasses =
  'w-full rounded-xl bg-white/[0.04] text-[14px] text-white ring-1 ring-inset ring-white/10 placeholder:text-white/35 transition-[box-shadow,background-color] duration-150 hover:ring-white/20 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#C85A32]/70 disabled:cursor-not-allowed disabled:opacity-60'

/** Labeled text input / textarea with validation message (NFR-07, NFR-10). */
export default function Input({
  label,
  error,
  hint,
  icon: Icon,
  multiline = false,
  rows = 4,
  rightSlot,
  className,
  inputClassName,
  id,
  ...props
}) {
  const autoId = useId()
  const fieldId = id ?? autoId
  const messageId = `${fieldId}-msg`
  const Comp = multiline ? 'textarea' : 'input'

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-[13px] font-medium text-white/80">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            className={cn('pointer-events-none absolute left-3.5 size-[17px] text-white/40', multiline ? 'top-3.5' : 'top-1/2 -translate-y-1/2')}
          />
        )}
        <Comp
          id={fieldId}
          rows={multiline ? rows : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            fieldClasses,
            multiline ? 'min-h-[96px] resize-y px-3.5 py-3 leading-relaxed' : 'h-11 px-3.5',
            Icon && 'pl-10',
            rightSlot && 'pr-12',
            error && 'ring-[#EF4444]/60 hover:ring-[#EF4444]/70 focus:ring-[#EF4444]/70',
            inputClassName,
          )}
          {...props}
        />
        {rightSlot && <div className="absolute top-1/2 right-1.5 -translate-y-1/2">{rightSlot}</div>}
      </div>
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-[#FCA5A5]">
          <CircleAlert className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="mt-1.5 text-[12px] leading-snug text-white/45">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
