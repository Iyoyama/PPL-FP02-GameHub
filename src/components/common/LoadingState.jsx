import { LoaderCircle } from 'lucide-react'
import cn from '../../utils/cn'

/** Spinner (default) or skeleton card grid. */
export default function LoadingState({ label = 'Memuat…', variant = 'spinner', count = 4, className }) {
  if (variant === 'cards') {
    return (
      <div className={cn('grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)} aria-busy="true" aria-label={label}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="skeleton aspect-[3/4] rounded-[20px]" />
        ))}
      </div>
    )
  }
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-20 text-center', className)} role="status" aria-live="polite">
      <div className="relative grid size-14 place-items-center">
        <span className="absolute inset-0 rounded-full border-2 border-white/[0.06]" />
        <LoaderCircle className="size-14 animate-spin text-[#E58A63]" strokeWidth={1.2} />
      </div>
      <p className="text-[14px] font-medium text-white/60">{label}</p>
    </div>
  )
}
