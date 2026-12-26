import { useState } from 'react'
import { Star } from 'lucide-react'
import cn from '../../utils/cn'

const LABELS = ['Sangat buruk', 'Kurang', 'Cukup', 'Bagus', 'Luar biasa']

/** Read-only star display (supports fractional values) or an interactive 1–5 picker. */
export default function RatingStars({ value = 0, size = 16, interactive = false, onChange, className, invalid = false }) {
  const [hover, setHover] = useState(0)

  if (!interactive) {
    return (
      <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`Rating ${value} dari 5`} role="img">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, value - (i - 1)))
          return (
            <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
              <Star className="absolute inset-0 fill-white/[0.08] text-white/15" style={{ width: size, height: size }} strokeWidth={1.5} />
              <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className="fill-[#F59E0B] text-[#F59E0B]" style={{ width: size, height: size }} strokeWidth={1.5} />
              </span>
            </span>
          )
        })}
      </span>
    )
  }

  const shown = hover || value
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      <div
        role="radiogroup"
        aria-label="Pilih rating 1 sampai 5"
        aria-invalid={invalid}
        className="inline-flex items-center gap-1"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} bintang`}
            tabIndex={value === i || (!value && i === 1) ? 0 : -1}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(0)}
            onClick={() => onChange?.(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault()
                onChange?.(Math.min(5, (value || 0) + 1))
              }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault()
                onChange?.(Math.max(1, (value || 2) - 1))
              }
            }}
            className="grid place-items-center rounded-md p-0.5 transition-transform duration-150 hover:scale-110 focus-visible:outline-offset-0"
          >
            <Star
              style={{ width: size, height: size }}
              strokeWidth={1.5}
              className={cn(
                'transition-colors duration-150',
                i <= shown ? 'fill-[#F59E0B] text-[#F59E0B]' : invalid ? 'fill-transparent text-[#EF4444]/50' : 'fill-white/[0.05] text-white/25',
              )}
            />
          </button>
        ))}
      </div>
      <span className="min-w-[90px] text-[13px] font-medium text-white/60">{shown ? LABELS[shown - 1] : 'Pilih rating'}</span>
    </div>
  )
}
