import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import ModalDialog from '../common/ModalDialog'
import GlassButton from '../common/GlassButton'
import useReducedMotion from '../../hooks/useReducedMotion'
import formatCurrency, { isComingSoon } from '../../utils/formatCurrency'
import cn from '../../utils/cn'

const SCENE_MS = 4800

/** Simulated cinematic trailer: a Ken Burns sequence through the cover and screenshots. */
export default function TrailerModal({ game, open, onClose }) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="xl"
      title={game ? `${game.title} — Trailer` : 'Trailer'}
      description="Pratinjau sinematik dari dunia game. Video lengkap tersedia setelah rilis."
      footer={
        game && (
          <>
            <GlassButton variant="ghost" onClick={onClose}>
              Tutup
            </GlassButton>
            <GlassButton variant="primary" to={`/games/${game.id}`} onClick={onClose}>
              {isComingSoon(game) ? 'Coming Soon · Lihat detail' : `Lihat detail · ${formatCurrency(game.price)}`}
            </GlassButton>
          </>
        )
      }
    >
      {open && game && <TrailerPlayer key={game.id} game={game} />}
    </ModalDialog>
  )
}

function TrailerPlayer({ game }) {
  const reduced = useReducedMotion()
  const scenes = [game.cover, ...(game.screenshots ?? [])]
  const [scene, setScene] = useState(0)
  const [playing, setPlaying] = useState(!reduced)

  const go = (i) => setScene((i + scenes.length) % scenes.length)

  return (
    <div>
      <div className="group relative aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
        {scenes.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt=""
            className={cn(
              'absolute inset-0 h-full w-full object-cover transition-opacity duration-700',
              i === scene ? 'opacity-100' : 'opacity-0',
            )}
            style={
              i === scene && !reduced
                ? { animation: `kenburns ${SCENE_MS + 800}ms ease-out forwards`, animationPlayState: playing ? 'running' : 'paused' }
                : reduced
                  ? undefined
                  : { transform: 'scale(1.14) translate3d(-2%, -1.5%, 0)' }
            }
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0)_45%),linear-gradient(90deg,rgba(0,0,0,0.35),transparent_40%)]" />

        <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-white/80 uppercase backdrop-blur-md">
          <span className={cn('size-1.5 rounded-full', playing ? 'animate-pulse bg-[#EF4444]' : 'bg-white/50')} />
          {playing ? 'Memutar' : 'Dijeda'}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
          <p className="text-[22px] font-bold tracking-[-0.02em] text-white sm:text-[30px]">{game.title}</p>
          {game.tagline && <p className="mt-1 text-[13px] text-white/70 sm:text-[15px]">{game.tagline}</p>}
        </div>

        {!playing && (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label="Putar trailer"
            className="glass glass-edge absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white transition hover:scale-105"
          >
            <Play className="size-6 translate-x-0.5 fill-current" />
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <GlassButton
          variant="glass"
          size="icon"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Jeda' : 'Putar'}
          leftIcon={playing ? Pause : Play}
          className="[&_svg]:fill-current"
        />
        <GlassButton variant="ghost" size="icon-sm" onClick={() => go(scene - 1)} aria-label="Adegan sebelumnya" leftIcon={ChevronLeft} />
        <div className="flex flex-1 items-center gap-1.5">
          {scenes.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Adegan ${i + 1}`}
              className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/12"
            >
              {i < scene && <span className="absolute inset-0 bg-white/80" />}
              {i === scene && (
                <span
                  key={`p-${scene}`}
                  className="absolute inset-0 origin-left bg-white"
                  onAnimationEnd={() => go(scene + 1)}
                  style={
                    reduced
                      ? { transform: 'scaleX(0.04)' }
                      : { animation: `progress-fill ${SCENE_MS}ms linear forwards`, animationPlayState: playing ? 'running' : 'paused' }
                  }
                />
              )}
            </button>
          ))}
        </div>
        <GlassButton variant="ghost" size="icon-sm" onClick={() => go(scene + 1)} aria-label="Adegan berikutnya" leftIcon={ChevronRight} />
        <span className="w-12 text-right text-[12px] font-medium text-white/50 tabular-nums">
          {String(scene + 1).padStart(2, '0')} / {String(scenes.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  )
}
