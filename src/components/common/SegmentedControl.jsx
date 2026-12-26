import cn from '../../utils/cn'

export default function SegmentedControl({ options, value, onChange, className, label }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-white/[0.04] p-1 ring-1 ring-white/[0.08] ring-inset', className)}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-all duration-200',
              active
                ? 'bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-white/15 ring-inset'
                : 'text-white/55 hover:text-white',
            )}
          >
            {opt.dot && <span className={cn('size-1.5 rounded-full', opt.dot)} />}
            {opt.label}
            {opt.count != null && (
              <span className={cn('rounded-full px-1.5 text-[11px] tabular-nums', active ? 'bg-white/15 text-white' : 'bg-white/[0.06] text-white/45')}>
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
