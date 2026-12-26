import { ChevronLeft, ChevronRight } from 'lucide-react'
import cn from '../../utils/cn'

export default function Pagination({ page, pageCount, onChange, total, pageSize, className }) {
  if (pageCount <= 1) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <p className="text-[12.5px] text-white/50">
        Menampilkan <span className="font-medium text-white/80">{from}–{to}</span> dari{' '}
        <span className="font-medium text-white/80">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          aria-label="Halaman sebelumnya"
          className="grid size-8 place-items-center rounded-full text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="size-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'grid h-8 min-w-8 place-items-center rounded-full px-2 text-[12.5px] font-medium transition',
              p === page ? 'bg-white/[0.1] text-white ring-1 ring-inset ring-white/15' : 'text-white/55 hover:bg-white/[0.06] hover:text-white',
            )}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page === pageCount}
          aria-label="Halaman berikutnya"
          className="grid size-8 place-items-center rounded-full text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
