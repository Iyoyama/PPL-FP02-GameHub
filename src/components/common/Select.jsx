import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { fieldClasses } from './Input'
import cn from '../../utils/cn'

export default function Select({ label, error, className, selectClassName, id, children, icon: Icon, ...props }) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-[13px] font-medium text-white/80">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/45" />}
        <select
          id={fieldId}
          aria-invalid={Boolean(error)}
          className={cn(
            fieldClasses,
            'h-11 cursor-pointer appearance-none pr-10 pl-3.5 [&>option]:bg-[#111827]',
            Icon && 'pl-10',
            error && 'ring-[#EF4444]/60',
            selectClassName,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-white/45" />
      </div>
      {error && <p className="mt-1.5 text-[12.5px] text-[#FCA5A5]">{error}</p>}
    </div>
  )
}
