import { Star } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { formatRating } from '../../utils/formatCurrency'

/** Cinematic artwork panel used beside the auth forms. */
export default function AuthShowcase({ gameId, eyebrow, title, description }) {
  const { getGame, publishedGames, getRating, getGenreNames } = useStore()
  const game = getGame(gameId) ?? publishedGames[0]
  if (!game) return null
  const rating = getRating(game.id)

  return (
    <div className="glass-edge relative hidden min-h-[620px] overflow-hidden rounded-[28px] bg-[#111827] lg:block">
      <img
        src={game.cover}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: game.coverPosition }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[60%]">
        <div className="absolute inset-0 backdrop-blur-[4px] [mask-image:linear-gradient(0deg,#000_0%,#000_45%,transparent_100%)]" />
        <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(0deg,#000_0%,#000_25%,transparent_70%)]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,14,20,0.95)_0%,rgba(11,14,20,0.45)_45%,rgba(11,14,20,0.1)_70%)]" />

      <div className="glass glass-edge absolute top-6 left-6 inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[12.5px] font-medium text-white">
        {game.title}
        <span className="text-white/35">•</span>
        <Star className="size-3.5 fill-[#F59E0B] text-[#F59E0B]" />
        {rating.count ? formatRating(rating.average) : 'Baru'}
      </div>

      <div className="absolute inset-x-0 bottom-0 p-9">
        <p className="text-[11.5px] font-semibold tracking-[0.18em] text-[#F2A07D] uppercase">{eyebrow}</p>
        <h2 className="mt-3 max-w-[460px] text-[34px] leading-[1.05] font-bold tracking-[-0.03em] text-white">{title}</h2>
        <p className="mt-3 max-w-[420px] text-[14.5px] leading-relaxed text-white/65">{description}</p>
        <div className="mt-7 flex flex-wrap gap-2">
          {getGenreNames(game).map((g) => (
            <span key={g} className="rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-white/70 uppercase ring-1 ring-white/10 ring-inset">
              {g}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
