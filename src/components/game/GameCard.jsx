import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, ShoppingBag, Star } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import formatCurrency, { formatRating, isComingSoon } from '../../utils/formatCurrency'
import cn from '../../utils/cn'

/** Full-bleed cover card: sharp artwork on top, progressive frosted glass across the bottom. */
export default function GameCard({ game, className }) {
  const { getGenreNames, getRating, isOwned, isInCart } = useStore()
  const rating = getRating(game.id)
  const genres = getGenreNames(game).slice(0, 2)
  const owned = isOwned(game.id)
  const inCart = !owned && isInCart(game.id)
  const comingSoon = isComingSoon(game)

  return (
    <Link
      to={`/games/${game.id}`}
      className={cn(
        'glass-edge group relative isolate block aspect-[3/4] overflow-hidden rounded-[20px] bg-[#111827] shadow-[0_24px_60px_-32px_rgba(0,0,0,0.95)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] [--edge-a:rgba(255,255,255,0.22)] hover:-translate-y-1.5 hover:shadow-[0_40px_80px_-32px_rgba(0,0,0,1)] hover:[--edge-a:rgba(255,255,255,0.42)]',
        className,
      )}
    >
      <img
        src={game.cover}
        alt={game.title}
        loading="lazy"
        style={{ objectPosition: game.coverPosition }}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
      />

      {/* Progressive frosted glass from ~60% height to the bottom */}
      <div aria-hidden className="absolute inset-x-0 top-[58%] bottom-0">
        <div className="absolute inset-0 backdrop-blur-[3px] [mask-image:linear-gradient(180deg,transparent_0%,#000_35%)]" />
        <div className="absolute inset-0 backdrop-blur-[8px] [mask-image:linear-gradient(180deg,transparent_15%,#000_60%)]" />
        <div className="absolute inset-0 backdrop-blur-lg [mask-image:linear-gradient(180deg,transparent_35%,#000_82%)]" />
      </div>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(180deg,rgba(11,14,20,0)_0%,rgba(11,14,20,0.5)_42%,rgba(11,14,20,0.9)_100%)]"
      />

      {(owned || inCart) && (
        <span className="glass glass-edge absolute top-3 left-3 inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold text-white">
          {owned ? (
            <>
              <BadgeCheck className="size-3.5 text-[#34D399]" /> Dimiliki
            </>
          ) : (
            <>
              <ShoppingBag className="size-3.5 text-[#F2A07D]" /> Di keranjang
            </>
          )}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 flex min-h-[32%] flex-col justify-end gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-[17px] leading-tight font-bold tracking-[-0.015em] text-white">{game.title}</h3>
          <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] text-white/55 uppercase">
            <span className="truncate">{genres.join(' · ') || 'Game'}</span>
            <span className="text-white/30">•</span>
            <Star className="size-3 shrink-0 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="shrink-0 text-white/85">{rating.count ? formatRating(rating.average) : 'Baru'}</span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="glass glass-edge relative inline-flex h-8 items-center rounded-full px-3 text-[13px] font-semibold tracking-[-0.01em] text-white">
            {comingSoon ? 'Coming Soon' : formatCurrency(game.price)}
          </span>
          <span className="inline-flex h-8 items-center gap-1 rounded-full bg-white/[0.07] px-3 text-[12.5px] font-medium text-white/85 ring-1 ring-white/15 transition-colors duration-300 ring-inset group-hover:bg-white group-hover:text-[#0B0E14]">
            View Detail
            <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
