import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowUpDown, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import GameCard from '../../components/game/GameCard'
import FilterSidebar from '../../components/game/FilterSidebar'
import PageHeader from '../../components/common/PageHeader'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import GlassButton from '../../components/common/GlassButton'
import GlassPanel from '../../components/common/GlassPanel'
import EmptyState from '../../components/common/EmptyState'
import ModalDialog from '../../components/common/ModalDialog'
import { useStore } from '../../context/StoreContext'
import { SORT_OPTIONS, PRICE_PRESETS, matchPreset } from '../../utils/catalog'
import formatCurrency from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

export default function CatalogPage() {
  const { publishedGames, categories, getRating } = useStore()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') ?? ''
  const minPrice = params.get('min') ?? ''
  const maxPrice = params.get('max') ?? ''
  const sort = params.get('sort') ?? 'popular'
  const selectedGenres = useMemo(
    () => (params.get('genre') ?? '').split(',').filter((id) => id && categories.some((c) => c.id === id)),
    [params, categories],
  )

  const update = (patch) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => {
      const empty = value == null || value === '' || (Array.isArray(value) && value.length === 0)
      if (empty) next.delete(key)
      else next.set(key, Array.isArray(value) ? value.join(',') : String(value))
    })
    setParams(next, { replace: true })
  }

  const toggleGenre = (id) =>
    update({ genre: selectedGenres.includes(id) ? selectedGenres.filter((g) => g !== id) : [...selectedGenres, id] })
  const resetFilters = () => update({ q: '', genre: [], min: '', max: '' })

  const genreCounts = useMemo(() => {
    const map = new Map()
    for (const g of publishedGames) for (const id of g.genres) map.set(id, (map.get(id) ?? 0) + 1)
    return map
  }, [publishedGames])

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    const min = minPrice === '' ? null : Number(minPrice)
    const max = maxPrice === '' ? null : Number(maxPrice)
    const list = publishedGames.filter(
      (g) =>
        (!query || g.title.toLowerCase().includes(query)) &&
        (selectedGenres.length === 0 || selectedGenres.some((id) => g.genres.includes(id))) &&
        (min == null || g.price >= min) &&
        (max == null || g.price <= max),
    )
    const sorters = {
      popular: (a, b) => b.sales - a.sales,
      rating: (a, b) => getRating(b.id).average - getRating(a.id).average,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      newest: (a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''),
      title: (a, b) => a.title.localeCompare(b.title),
    }
    return list.sort(sorters[sort] ?? sorters.popular)
  }, [publishedGames, q, selectedGenres, minPrice, maxPrice, sort, getRating])

  const priceActive = minPrice !== '' || maxPrice !== ''
  const activeCount = (q ? 1 : 0) + selectedGenres.length + (priceActive ? 1 : 0)
  const presetLabel = PRICE_PRESETS.find((p) => p.id === matchPreset(minPrice, maxPrice))?.label
  const priceLabel =
    presetLabel ??
    `${minPrice !== '' ? formatCurrency(minPrice) : 'Rp 0'} – ${maxPrice !== '' ? formatCurrency(maxPrice) : 'tanpa batas'}`

  const sidebarProps = {
    categories,
    genreCounts,
    selectedGenres,
    onToggleGenre: toggleGenre,
    minPrice,
    maxPrice,
    onPriceChange: ({ min, max }) => update({ min, max }),
    onReset: resetFilters,
    activeCount,
  }

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <PageHeader
        eyebrow="Katalog"
        title="Jelajahi semua game"
        description={`${publishedGames.length} game tersedia. Cari berdasarkan judul, saring berdasarkan genre dan harga.`}
      />

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Input
          className="flex-1"
          icon={Search}
          type="search"
          aria-label="Cari game berdasarkan judul"
          placeholder="Cari judul game, mis. Call of Duty : Modern Warfare 4"
          value={q}
          onChange={(e) => update({ q: e.target.value })}
          inputClassName="h-12 rounded-2xl text-[15px]"
          rightSlot={
            q && (
              <button
                type="button"
                onClick={() => update({ q: '' })}
                aria-label="Hapus pencarian"
                className="grid size-9 place-items-center rounded-full text-white/45 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="size-4" />
              </button>
            )
          }
        />
        <div className="flex gap-3">
          <Select
            icon={ArrowUpDown}
            aria-label="Urutkan"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === 'popular' ? '' : e.target.value })}
            className="flex-1 sm:w-[220px] sm:flex-none"
            selectClassName="h-12 rounded-2xl"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </Select>
          <GlassButton
            variant="glass"
            size="lg"
            leftIcon={SlidersHorizontal}
            onClick={() => setFiltersOpen(true)}
            className="h-12 lg:hidden"
          >
            Filter{activeCount ? ` (${activeCount})` : ''}
          </GlassButton>
        </div>
      </div>

      {activeCount > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {q && <Chip label={`“${q}”`} onRemove={() => update({ q: '' })} />}
          {selectedGenres.map((id) => (
            <Chip key={id} label={categories.find((c) => c.id === id)?.name} onRemove={() => toggleGenre(id)} />
          ))}
          {priceActive && <Chip label={priceLabel} onRemove={() => update({ min: '', max: '' })} />}
          <button type="button" onClick={resetFilters} className="px-2 text-[12.5px] font-medium text-white/50 hover:text-white">
            Hapus semua
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[272px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filter katalog">
          <div className="sticky top-[100px]">
            <FilterSidebar {...sidebarProps} />
          </div>
        </aside>

        <div className="min-w-0">
          <p className="mb-5 text-[13px] text-white/50" aria-live="polite">
            Menampilkan <span className="font-semibold text-white/85">{results.length}</span> dari {publishedGames.length} game
          </p>
          {results.length === 0 ? (
            <GlassPanel className="px-6">
              <EmptyState
                icon={SearchX}
                title="Tidak ada game yang cocok"
                description="Coba ubah kata kunci, kurangi filter genre, atau perluas rentang harga."
              >
                <GlassButton variant="primary" onClick={resetFilters}>
                  Reset filter
                </GlassButton>
              </EmptyState>
            </GlassPanel>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((g) => (
                <GameCard key={g.id} game={g} />
              ))}
            </div>
          )}
        </div>
      </div>

      <ModalDialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter game"
        size="sm"
        footer={
          <GlassButton variant="primary" fullWidth onClick={() => setFiltersOpen(false)}>
            Tampilkan {results.length} game
          </GlassButton>
        }
      >
        <FilterSidebar {...sidebarProps} bare />
      </ModalDialog>
    </div>
  )
}

function Chip({ label, onRemove }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white/[0.06] pr-1 pl-3 text-[12.5px] font-medium text-white/85 ring-1 ring-white/10 ring-inset">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus filter ${label}`}
        className="grid size-6 place-items-center rounded-full text-white/50 hover:bg-white/10 hover:text-white"
      >
        <X className="size-3.5" />
      </button>
    </span>
  )
}
