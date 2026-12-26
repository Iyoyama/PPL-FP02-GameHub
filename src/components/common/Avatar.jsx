import { useState } from 'react'
import asset from '../../utils/assets'
import { getPreset } from '../../utils/avatars'
import cn from '../../utils/cn'

export default function Avatar({ value, name = '', size = 36, className }) {
  const [broken, setBroken] = useState(false)
  const preset = getPreset(value)
  const initial = (name || '?').trim().charAt(0).toUpperCase()
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) }

  if (value && !preset && !broken) {
    return (
      <img
        src={asset(value)}
        alt={name}
        onError={() => setBroken(true)}
        style={style}
        className={cn('shrink-0 rounded-full object-cover ring-1 ring-white/15', className)}
      />
    )
  }
  const p = preset ?? { from: '#E2E8F0', to: '#334155' }
  return (
    <span
      aria-label={name}
      style={{ ...style, backgroundImage: `linear-gradient(140deg, ${p.from}, ${p.to})` }}
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white ring-1 ring-white/20 [text-shadow:0_1px_2px_rgba(0,0,0,0.35)]',
        className,
      )}
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.45),transparent_55%)]" />
      <span className="relative">{initial}</span>
    </span>
  )
}
