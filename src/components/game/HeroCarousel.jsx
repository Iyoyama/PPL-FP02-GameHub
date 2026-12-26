import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Play, Sparkles } from 'lucide-react'
import GlassButton from '../common/GlassButton'
import TrailerModal from './TrailerModal'
import useReducedMotion from '../../hooks/useReducedMotion'
import formatCurrency, { isComingSoon } from '../../utils/formatCurrency'
import cn from '../../utils/cn'

const SLIDE_MS = 8000
// Half of the center card width: min(1160px, 100% - 120px) / 2
const HALF_CARD = 'min(580px, 50% - 60px)'

export default function HeroCarousel({ games, activeIndex, onChange }) {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const count = games.length
  if (count === 0) return null

  const active = games[activeIndex] ?? games[0]
  const go = (i) => onChange(((i % count) + count) % count)
  const prev = games[(activeIndex - 1 + count) % count]
  const next = games[(activeIndex + 1) % count]
  const autoplay = !reduced && count > 1
  const paused = hovered || trailerOpen

  const thumbs = (variant) => (
    <div className={cn('flex items-center gap-2', variant === 'mobile' && 'overflow-x-auto no-scrollbar')}>
      {games.map((g, i) => {
        const isActive = i === activeIndex
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => go(i)}
            aria-label={`Tampilkan ${g.title}`}
            aria-current={isActive ? 'true' : undefined}
            className={cn(
              'relative shrink-0 overflow-hidden rounded-xl transition-all duration-300',
              variant === 'mobile' ? 'h-10 w-16' : 'h-12 w-[76px]',
              isActive
                ? 'opacity-100 ring-2 ring-[#E58A63] ring-offset-2 ring-offset-[#0E121B]/40'
                : 'opacity-55 ring-1 ring-white/15 hover:opacity-90',
            )}
          >
            <img src={g.cover} alt="" className="h-full w-full object-cover" style={{ objectPosition: g.coverPosition }} />
            {isActive && autoplay && (
              <span className="absolute inset-x-1.5 bottom-1 h-[3px] overflow-hidden rounded-full bg-black/40">
                <span
                  key={`${activeIndex}-${variant}`}
                  className="block h-full origin-left rounded-full bg-white"
                  onAnimationEnd={() => go(activeIndex + 1)}
                  style={{ animation: `progress-fill ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
                />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )

  return (
    <section aria-roledescription="carousel" aria-label="Game pilihan minggu ini" className="relative pt-6 sm:pt-8">
      <div className="relative h-[620px] sm:h-[560px] md:h-[480px]">
        {count > 1 && (
          <>
            <PeekCard game={prev} side="left" onClick={() => go(activeIndex - 1)} />
            <PeekCard game={next} side="right" onClick={() => go(activeIndex + 1)} />
          </>
        )}

        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="glass-edge relative isolate mx-auto h-full w-[calc(100%-32px)] max-w-[1160px] overflow-hidden rounded-[24px] bg-[#111827] shadow-[0_60px_120px_-50px_rgba(0,0,0,0.95)] [--edge-a:rgba(255,255,255,0.3)] md:w-[calc(100%-120px)]"
        >
          {/* Full-bleed artwork */}
          {games.map((g, i) => (
            <img
              key={g.id}
              src={g.cover}
              alt={i === activeIndex ? `${g.title} key art` : ''}
              aria-hidden={i !== activeIndex}
              className={cn(
                'absolute inset-0 h-full w-full object-cover object-[var(--pos)] transition-[opacity,transform] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:object-center',
                i === activeIndex ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0',
              )}
              style={{ '--pos': g.coverPosition }}
            />
          ))}

          {/* Desktop: progressive frosted blur across the left 45%, right 55% stays sharp */}
          <div aria-hidden className="absolute inset-y-0 left-0 hidden w-[45%] md:block">
            <div className="absolute inset-0 backdrop-blur-[4px] [mask-image:linear-gradient(90deg,#000_0%,#000_55%,transparent_100%)]" />
            <div className="absolute inset-0 backdrop-blur-[12px] [mask-image:linear-gradient(90deg,#000_0%,#000_38%,transparent_82%)]" />
            <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(90deg,#000_0%,#000_22%,transparent_65%)]" />
          </div>
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(11,14,20,0.92)_0%,rgba(11,14,20,0.62)_48%,rgba(11,14,20,0)_100%)] md:block"
          />
          <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-[40%] bg-[linear-gradient(0deg,rgba(11,14,20,0.55),transparent)] md:block" />

          {/* Mobile: the same treatment rises from the bottom */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[74%] md:hidden">
            <div className="absolute inset-0 backdrop-blur-[4px] [mask-image:linear-gradient(0deg,#000_0%,#000_50%,transparent_100%)]" />
            <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(0deg,#000_0%,#000_35%,transparent_75%)]" />
          </div>
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,14,20,0.96)_0%,rgba(11,14,20,0.72)_42%,rgba(11,14,20,0)_72%)] md:hidden"
          />

          {/* Mobile status pill */}
          <Link
            to={`/games/${active.id}`}
            className="glass glass-edge absolute top-4 left-4 z-10 inline-flex h-9 max-w-[calc(100%-32px)] items-center gap-2 rounded-full px-3.5 text-[12.5px] font-medium text-white md:hidden"
          >
            <span className="truncate">{active.title}</span>
            <span className="text-white/35">•</span>
            <span className="shrink-0 font-semibold">{isComingSoon(active) ? 'Coming Soon' : formatCurrency(active.price)}</span>
          </Link>

          {/* Left content */}
          <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-8 md:justify-center md:p-12 lg:pl-14">
            <div className="max-w-[520px]">
              <span className="glass glass-edge relative inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[11px] font-semibold tracking-[0.18em] text-white/85 uppercase">
                <Sparkles className="size-3.5 text-[#F2A07D]" />
                Pilihan minggu ini
              </span>
              <h1 className="mt-5 text-[36px] leading-[1.02] font-bold tracking-[-0.035em] text-white sm:text-[46px] lg:text-[56px]">
                Dunia baru.
                <br />
                <span className="bg-linear-to-r from-white via-[#F7D9CB] to-[#E9A687] bg-clip-text text-transparent">
                  Petualangan tanpa batas.
                </span>
              </h1>
              <p className="mt-4 max-w-[440px] text-[14.5px] leading-relaxed text-white/70 sm:text-[15.5px]">
                Temukan game favorit berikutnya. Dari dunia futuristik hingga kisah epik, semuanya dimulai di GameHub.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <GlassButton to="/catalog" variant="primary" size="lg" rightIcon={ArrowRight}>
                  Buka katalog
                </GlassButton>
                <GlassButton variant="glass" size="lg" leftIcon={Play} onClick={() => setTrailerOpen(true)} className="[&_svg]:fill-current">
                  Tonton Trailer
                </GlassButton>
              </div>
              <div className="mt-6 md:hidden">{thumbs('mobile')}</div>
            </div>
          </div>

          {/* Desktop bottom-right overlay: status pill + thumbnail switcher */}
          <div className="absolute right-5 bottom-5 z-10 hidden flex-col items-end gap-3 md:flex lg:right-7 lg:bottom-7">
            <Link
              to={`/games/${active.id}`}
              className="glass glass-edge group relative inline-flex h-10 items-center gap-2.5 rounded-full pr-3 pl-4 text-[13.5px] font-medium text-white transition hover:bg-white/[0.09]"
            >
              <span className="size-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_2px_rgba(16,185,129,0.5)]" />
              <span key={active.id} className="animate-fade-in">
                {active.title}
              </span>
              <span className="text-white/35">•</span>
              <span className="font-semibold">{isComingSoon(active) ? 'Coming Soon' : formatCurrency(active.price)}</span>
              <ArrowUpRight className="size-4 text-white/55 transition group-hover:text-white" />
            </Link>
            <div className="glass glass-edge relative rounded-2xl p-2">{thumbs('desktop')}</div>
          </div>
        </div>
      </div>

      <TrailerModal game={active} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </section>
  )
}

function PeekCard({ game, side, onClick }) {
  const left = side === 'left'
  const Icon = left ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${left ? 'Sebelumnya' : 'Berikutnya'}: ${game.title}`}
      className="glass-edge group absolute top-1/2 hidden h-[400px] w-[640px] -translate-y-1/2 overflow-hidden rounded-[22px] bg-[#111827] [--edge-a:rgba(255,255,255,0.14)] lg:block"
      style={left ? { right: `calc(50% + ${HALF_CARD} + 18px)` } : { left: `calc(50% + ${HALF_CARD} + 18px)` }}
    >
      <img
        src={game.cover}
        alt=""
        className="h-full w-full scale-[1.02] object-cover opacity-50 brightness-75 saturate-[0.8] transition duration-500 group-hover:scale-105 group-hover:opacity-75"
      />
      <div
        className={cn(
          'absolute inset-0',
          left
            ? 'bg-[linear-gradient(90deg,rgba(11,14,20,0.9),rgba(11,14,20,0.35))]'
            : 'bg-[linear-gradient(270deg,rgba(11,14,20,0.9),rgba(11,14,20,0.35))]',
        )}
      />
      <span
        className={cn(
          'glass absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-white/70 transition group-hover:text-white',
          left ? 'right-3' : 'left-3',
        )}
      >
        <Icon className="size-4" />
      </span>
    </button>
  )
}
