import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, CornerDownLeft, Search, SearchX } from 'lucide-react'
import ModalDialog from '../common/ModalDialog'
import { useStore } from '../../context/StoreContext'
import formatCurrency, { isComingSoon } from '../../utils/formatCurrency'
import cn from '../../utils/cn'

/** Command-palette style quick search over Published games (FR-06). */
export default function SearchDialog({ open, onClose }) {
  return (
    <ModalDialog open={open} onClose={onClose} hideClose size="md" bodyClassName="px-0 pb-0 sm:px-0 sm:pb-0">
      {open && <SearchBody onClose={onClose} />}
    </ModalDialog>
  )
}

function SearchBody({ onClose }) {
  const navigate = useNavigate()
  const { publishedGames, getGenreNames } = useStore()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const q = query.trim().toLowerCase()
  const results = useMemo(() => {
    if (!q) return [...publishedGames].sort((a, b) => b.sales - a.sales).slice(0, 5)
    return publishedGames.filter((g) => g.title.toLowerCase().includes(q)).slice(0, 6)
  }, [publishedGames, q])

  const go = (path) => {
    onClose()
    navigate(path)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[active]) go(`/games/${results[active].id}`)
      else if (q) go(`/catalog?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div className="-mt-5 sm:-mt-6">
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 sm:px-6">
        <Search className="size-5 shrink-0 text-white/45" />
        <input
          data-autofocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder="Cari judul game…"
          aria-label="Cari judul game"
          className="h-16 w-full bg-transparent text-[16px] text-white placeholder:text-white/35 focus:outline-none"
        />
        <kbd className="hidden rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-white/45 ring-1 ring-white/10 sm:inline">
          Esc
        </kbd>
      </div>

      <div className="max-h-[56dvh] overflow-y-auto p-2.5">
        <p className="px-3 pt-2 pb-2 text-[11px] font-semibold tracking-[0.16em] text-white/35 uppercase">
          {q ? `Hasil untuk “${query.trim()}”` : 'Populer di GameHub'}
        </p>
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <SearchX className="size-7 text-white/30" />
            <p className="text-[14px] font-medium text-white/80">Tidak ada game yang cocok</p>
            <p className="text-[13px] text-white/45">Coba kata kunci lain atau jelajahi katalog lengkap.</p>
          </div>
        ) : (
          <ul role="listbox" aria-label="Hasil pencarian">
            {results.map((g, i) => (
              <li key={g.id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(`/games/${g.id}`)}
                  className={cn(
                    'flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors',
                    i === active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]',
                  )}
                >
                  <img src={g.cover} alt="" className="h-11 w-[72px] shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-semibold text-white">{g.title}</span>
                    <span className="block truncate text-[12px] tracking-wide text-white/45 uppercase">
                      {getGenreNames(g).join(' · ')}
                    </span>
                  </span>
                  <span className="hidden text-[13px] font-semibold text-white/80 sm:block">
                    {isComingSoon(g) ? 'Coming Soon' : formatCurrency(g.price)}
                  </span>
                  <ArrowUpRight className={cn('size-4 shrink-0 transition', i === active ? 'text-white' : 'text-white/30')} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-3 sm:px-6">
        <span className="hidden items-center gap-1.5 text-[12px] text-white/40 sm:flex">
          <CornerDownLeft className="size-3.5" /> untuk membuka
        </span>
        <button
          type="button"
          onClick={() => go(q ? `/catalog?q=${encodeURIComponent(query.trim())}` : '/catalog')}
          className="ml-auto text-[13px] font-semibold text-[#F2A07D] transition hover:text-[#FFC1A6]"
        >
          {q ? 'Lihat semua hasil di katalog →' : 'Buka katalog lengkap →'}
        </button>
      </div>
    </div>
  )
}
