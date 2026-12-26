import asset from '../../utils/assets'
import cn from '../../utils/cn'

/**
 * Zoomed, horizontally mirrored, heavily blurred copy of the active hero cover.
 * Lights the upper part of the page with the artwork's palette and fades into #0B0E14.
 */
export default function MirroredBackdrop({ games, activeIndex }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -top-[76px] z-0 h-[1320px] overflow-hidden [mask-image:linear-gradient(180deg,#000_0%,#000_36%,transparent_100%)]"
    >
      <div className="absolute inset-[-14%] opacity-45 [filter:blur(140px)]">
        {games.map((g, i) => (
          <div
            key={g.id}
            className={cn(
              'absolute inset-0 bg-cover bg-center transition-opacity duration-[1400ms] ease-out',
              i === activeIndex ? 'opacity-100' : 'opacity-0',
            )}
            style={{ backgroundImage: `url("${asset(g.cover)}")`, transform: 'scaleX(-1) scale(1.35)' }}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,14,20,0.1)_0%,rgba(11,14,20,0.45)_55%,#0B0E14_100%)]" />
    </div>
  )
}
