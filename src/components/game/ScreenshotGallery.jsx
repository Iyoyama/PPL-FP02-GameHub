import { useState } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import ModalDialog from '../common/ModalDialog'
import cn from '../../utils/cn'

export default function ScreenshotGallery({ images, title }) {
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const count = images.length
  if (count === 0) return null
  const go = (i) => setIndex(((i % count) + count) % count)

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') go(index + 1)
    if (e.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <div>
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-roledescription="galeri"
        aria-label={`Screenshot ${title}, ${index + 1} dari ${count}`}
        className="glass-edge group relative aspect-video overflow-hidden rounded-[20px] bg-[#111827]"
      >
        {images.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={i === index ? `Screenshot ${i + 1} ${title}` : ''}
            className={cn('absolute inset-0 h-full w-full object-cover transition-opacity duration-500', i === index ? 'opacity-100' : 'opacity-0')}
          />
        ))}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(11,14,20,0.6),transparent)]" />
        {count > 1 && (
          <>
            <GalleryArrow side="left" onClick={() => go(index - 1)} />
            <GalleryArrow side="right" onClick={() => go(index + 1)} />
          </>
        )}
        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label="Perbesar screenshot"
          className="glass glass-edge absolute top-3 right-3 grid size-9 place-items-center rounded-full text-white/80 opacity-100 transition hover:text-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
        >
          <Expand className="size-4" />
        </button>
        <span className="glass absolute bottom-3 left-3 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-white/80 tabular-nums">
          {index + 1} / {count}
        </span>
      </div>

      {count > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Lihat screenshot ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              className={cn(
                'relative aspect-video w-[120px] shrink-0 overflow-hidden rounded-xl transition sm:w-[150px]',
                i === index ? 'ring-2 ring-[#E58A63]' : 'opacity-55 ring-1 ring-white/10 hover:opacity-90',
              )}
            >
              <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <ModalDialog open={lightbox} onClose={() => setLightbox(false)} size="xl" title={`${title} · Screenshot ${index + 1}`}>
        <div className="relative overflow-hidden rounded-2xl" tabIndex={-1} onKeyDown={onKeyDown}>
          <img src={images[index]} alt={`Screenshot ${index + 1} ${title}`} className="w-full rounded-2xl object-cover" />
          {count > 1 && (
            <>
              <GalleryArrow side="left" onClick={() => go(index - 1)} visible />
              <GalleryArrow side="right" onClick={() => go(index + 1)} visible />
            </>
          )}
        </div>
      </ModalDialog>
    </div>
  )
}

function GalleryArrow({ side, onClick, visible = false }) {
  const Icon = side === 'left' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === 'left' ? 'Sebelumnya' : 'Berikutnya'}
      className={cn(
        'glass glass-edge absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-white transition hover:bg-white/[0.12]',
        side === 'left' ? 'left-3' : 'right-3',
        !visible && 'md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100',
      )}
    >
      <Icon className="size-5" />
    </button>
  )
}
