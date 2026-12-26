import cn from '../../utils/cn'

const TONES = {
  emerald: { pill: 'bg-[#10B981]/12 text-[#6EE7B7] ring-[#10B981]/30', dot: 'bg-[#10B981]' },
  amber: { pill: 'bg-[#F59E0B]/12 text-[#FCD34D] ring-[#F59E0B]/30', dot: 'bg-[#F59E0B]' },
  red: { pill: 'bg-[#EF4444]/12 text-[#FCA5A5] ring-[#EF4444]/30', dot: 'bg-[#EF4444]' },
  blue: { pill: 'bg-[#3B82F6]/12 text-[#93C5FD] ring-[#3B82F6]/30', dot: 'bg-[#3B82F6]' },
  slate: { pill: 'bg-white/[0.06] text-white/65 ring-white/12', dot: 'bg-white/45' },
  terracotta: { pill: 'bg-[#C85A32]/15 text-[#F2A07D] ring-[#C85A32]/35', dot: 'bg-[#E58A63]' },
}

const STATUS = {
  Success: { tone: 'emerald', label: 'Success' },
  Pending: { tone: 'amber', label: 'Pending', pulse: true },
  Failed: { tone: 'red', label: 'Failed' },
  Published: { tone: 'emerald', label: 'Published' },
  Draft: { tone: 'slate', label: 'Draft' },
  Active: { tone: 'emerald', label: 'Active' },
  Suspended: { tone: 'red', label: 'Suspended' },
  Visible: { tone: 'emerald', label: 'Tampil' },
  Hidden: { tone: 'slate', label: 'Disembunyikan' },
  Owned: { tone: 'emerald', label: 'Owned' },
  Customer: { tone: 'blue', label: 'Customer' },
  Administrator: { tone: 'terracotta', label: 'Administrator' },
}

export default function StatusBadge({ status, label, tone, size = 'sm', dot = true, className }) {
  const config = STATUS[status] ?? { tone: tone ?? 'slate', label: status }
  const t = TONES[tone ?? config.tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium ring-1 ring-inset',
        size === 'xs' ? 'h-5 px-2 text-[10.5px]' : size === 'md' ? 'h-7 px-3 text-[12.5px]' : 'h-6 px-2.5 text-[11.5px]',
        t.pill,
        className,
      )}
    >
      {dot && (
        <span className="relative flex size-1.5">
          {config.pulse && <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-70', t.dot)} />}
          <span className={cn('relative inline-flex size-1.5 rounded-full', t.dot)} />
        </span>
      )}
      {label ?? config.label}
    </span>
  )
}
