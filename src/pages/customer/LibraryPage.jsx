import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarDays, Gamepad2, Search, Star } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import EmptyState from '../../components/common/EmptyState'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import formatCurrency, { formatDate, formatLongDate } from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

export default function LibraryPage() {
  const { library, getGenreNames, getUserReview } = useStore()
  const { currentUser } = useAuth()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = library
      .map((e) => ({ ...e, title: e.game?.title ?? e.item.title, cover: e.game?.cover ?? e.item.cover }))
      .filter((e) => !q || e.title.toLowerCase().includes(q))
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title))
    return list
  }, [library, query, sort])

  const totalValue = library.reduce((s, e) => s + e.item.price, 0)

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <PageHeader
        eyebrow="Koleksi"
        title="Game Library"
        description="Game yang kamu miliki dari transaksi berstatus Success."
      />

      {library.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: 'Game dimiliki', value: library.length },
            { label: 'Nilai koleksi', value: formatCurrency(totalValue) },
            { label: 'Pembelian terakhir', value: formatLongDate(library[0].purchasedAt) },
          ].map((s) => (
            <GlassPanel key={s.label} className="px-5 py-4">
              <p className="text-[12px] text-white/45">{s.label}</p>
              <p className="mt-1 text-[20px] font-bold tracking-[-0.02em] text-white">{s.value}</p>
            </GlassPanel>
          ))}
        </div>
      )}

      {library.length === 0 ? (
        <GlassPanel className="mt-8 px-6">
          <EmptyState
            icon={Gamepad2}
            title="Library masih kosong"
            description="Game akan muncul di sini setelah pembayaranmu berhasil. Transaksi Pending atau Failed tidak menambahkan game."
          >
            <GlassButton to="/catalog" variant="primary" rightIcon={ArrowRight}>
              Buka katalog
            </GlassButton>
          </EmptyState>
        </GlassPanel>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Input
              className="flex-1"
              icon={Search}
              type="search"
              aria-label="Cari di library"
              placeholder="Cari di library…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Select aria-label="Urutkan library" value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-[220px]">
              <option value="recent">Terakhir dibeli</option>
              <option value="title">Judul A–Z</option>
            </Select>
          </div>

          {entries.length === 0 ? (
            <GlassPanel className="mt-6 px-6">
              <EmptyState compact icon={Search} title="Tidak ditemukan" description={`Tidak ada game di library yang cocok dengan “${query}”.`} />
            </GlassPanel>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((e) => {
                const review = getUserReview(e.gameId, currentUser.id)
                const available = Boolean(e.game)
                return (
                  <li key={e.gameId}>
                    <GlassPanel className="group overflow-hidden">
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={e.cover}
                          alt={e.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          style={{ objectPosition: e.game?.coverPosition }}
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,14,20,0.7),transparent_55%)]" />
                        <span className="glass glass-edge absolute top-3 left-3 inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold text-white">
                          <BadgeCheck className="size-3.5 text-[#34D399]" /> Owned
                        </span>
                      </div>
                      <div className="p-5">
                        <h3 className="truncate text-[16.5px] font-bold tracking-[-0.015em] text-white">{e.title}</h3>
                        <p className="mt-1 truncate text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                          {available ? getGenreNames(e.game).join(' · ') : 'Tidak lagi tersedia di katalog'}
                        </p>
                        <div className="mt-4 flex items-center justify-between gap-3 text-[12.5px] text-white/50">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="size-3.5" /> Dibeli {formatDate(e.purchasedAt)}
                          </span>
                          <span className="font-mono text-[11.5px] text-white/35">{e.transactionId}</span>
                        </div>
                        {available && (
                          <div className="mt-5 flex flex-wrap gap-2">
                            <GlassButton to={`/games/${e.gameId}`} variant="subtle" size="sm">
                              Lihat detail
                            </GlassButton>
                            <Link
                              to={`/games/${e.gameId}#ulasan`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-white/70 transition hover:bg-white/[0.06] hover:text-white"
                            >
                              <Star className={review ? 'size-4 fill-[#F59E0B] text-[#F59E0B]' : 'size-4'} />
                              {review ? `Ulasan kamu · ${review.rating}/5` : 'Tulis ulasan'}
                            </Link>
                          </div>
                        )}
                      </div>
                    </GlassPanel>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
