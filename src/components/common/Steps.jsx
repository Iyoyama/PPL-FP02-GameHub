import { Check } from 'lucide-react'
import cn from '../../utils/cn'

const STEPS = ['Keranjang', 'Checkout', 'Pembayaran']

export default function Steps({ current = 0, className }) {
  return (
    <ol className={cn('flex items-center gap-2 sm:gap-3', className)} aria-label="Langkah pembelian">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3">
            <span
              aria-current={active ? 'step' : undefined}
              className={cn(
                'inline-flex h-8 items-center gap-2 rounded-full pr-3.5 pl-1 text-[12.5px] font-medium ring-1 ring-inset',
                active && 'bg-white/[0.08] text-white ring-white/15',
                done && 'text-white/70 ring-white/10',
                !active && !done && 'text-white/35 ring-white/[0.06]',
              )}
            >
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full text-[11px] font-semibold',
                  active && 'bg-linear-to-br from-[#C85A32] to-[#A84320] text-white',
                  done && 'bg-[#10B981]/20 text-[#6EE7B7]',
                  !active && !done && 'bg-white/[0.05] text-white/40',
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              {label}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className={cn('h-px w-4 sm:w-8', done ? 'bg-white/30' : 'bg-white/10')} />}
          </li>
        )
      })}
    </ol>
  )
}
