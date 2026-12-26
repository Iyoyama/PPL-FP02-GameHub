import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Gamepad2, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import HeroCarousel from '../../components/game/HeroCarousel'
import MirroredBackdrop from '../../components/game/MirroredBackdrop'
import GameCard from '../../components/game/GameCard'
import GlassButton from '../../components/common/GlassButton'
import GlassPanel from '../../components/common/GlassPanel'
import EmptyState from '../../components/common/EmptyState'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import getGenreIcon from '../../utils/genreIcons'
import { HOME_CONTAINER } from '../../utils/layout'

export default function HomePage() {
  const { publishedGames, categories, getRating } = useStore()
  const { currentUser } = useAuth()
  const [active, setActive] = useState(0)

  const featured = useMemo(() => {
    const flagged = publishedGames.filter((g) => g.featured)
    return (flagged.length ? flagged : publishedGames).slice(0, 5)
  }, [publishedGames])
  const activeIndex = Math.min(active, Math.max(0, featured.length - 1))

  const picks = useMemo(
    () =>
      [...publishedGames]
        .sort((a, b) => getRating(b.id).average - getRating(a.id).average || b.sales - a.sales)
        .slice(0, 4),
    [publishedGames, getRating],
  )
  const popular = useMemo(() => {
    const pickIds = new Set(picks.map((g) => g.id))
    const rest = publishedGames.filter((g) => !pickIds.has(g.id))
    return [...(rest.length ? rest : publishedGames)].sort((a, b) => b.sales - a.sales).slice(0, 4)
  }, [publishedGames, picks])

  const genres = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: publishedGames.filter((g) => g.genres.includes(c.id)).length }))
        .filter((c) => c.count > 0),
    [categories, publishedGames],
  )

  if (publishedGames.length === 0) {
    return (
      <div className={HOME_CONTAINER}>
        <EmptyState
          icon={Gamepad2}
          title="Katalog sedang disiapkan"
          description="Belum ada game yang dipublikasikan. Kembali lagi nanti untuk petualangan baru."
        />
      </div>
    )
  }

  return (
    <div className="relative">
      <MirroredBackdrop games={featured} activeIndex={activeIndex} />

      <div className="relative z-10">
        <HeroCarousel games={featured} activeIndex={activeIndex} onChange={setActive} />

        <section className={`${HOME_CONTAINER} pt-20`} aria-labelledby="picks-title">
          <SectionHeader
            id="picks-title"
            eyebrow="Dikurasi untukmu"
            title="Pilihan GameHub"
            description="Rating tertinggi dari komunitas pemain terverifikasi."
          />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {picks.map((g, i) => (
              <div key={g.id} className="animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
                <GameCard game={g} />
              </div>
            ))}
          </div>
        </section>

        {genres.length > 0 && (
          <section className={`${HOME_CONTAINER} pt-20`} aria-labelledby="genre-title">
            <SectionHeader id="genre-title" eyebrow="Jelajahi" title="Temukan berdasarkan genre" />
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {genres.map((c) => {
                const Icon = getGenreIcon(c)
                return (
                  <Link
                    key={c.id}
                    to={`/catalog?genre=${c.id}`}
                    className="glass glass-edge group relative flex items-center gap-3 rounded-2xl p-3.5 transition hover:bg-white/[0.07] hover:[--edge-a:rgba(255,255,255,0.4)]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-white/70 ring-1 ring-white/10 transition ring-inset group-hover:bg-[#C85A32]/20 group-hover:text-[#F2A07D]">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-white">{c.name}</span>
                      <span className="block text-[12px] text-white/45">{c.count} game</span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        <section className={`${HOME_CONTAINER} pt-20`} aria-labelledby="popular-title">
          <SectionHeader
            id="popular-title"
            eyebrow="Sedang ramai"
            title="Populer minggu ini"
            description="Paling banyak dibeli pemain GameHub."
          />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {popular.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        </section>

        <section className={`${HOME_CONTAINER} pt-20 pb-24`}>
          <GlassPanel className="overflow-hidden rounded-[28px] p-7 sm:p-10">
            <div aria-hidden className="absolute -top-24 -right-16 size-[360px] rounded-full bg-[#C85A32]/25 blur-[100px]" />
            <div aria-hidden className="absolute -bottom-32 left-[20%] size-[300px] rounded-full bg-[#1E3A8A]/30 blur-[100px]" />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
              <div>
                <h2 className="text-[28px] leading-[1.1] font-bold tracking-[-0.03em] text-white sm:text-[36px]">
                  {currentUser ? 'Koleksimu menunggu game berikutnya.' : 'Satu akun. Semua petualanganmu.'}
                </h2>
                <p className="mt-3 max-w-[480px] text-[15px] leading-relaxed text-white/60">
                  Simpan game yang kamu beli di Game Library, pantau riwayat transaksi, dan bagikan ulasan untuk game yang kamu miliki.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  {currentUser ? (
                    <GlassButton to="/catalog" variant="primary" size="lg" rightIcon={ArrowRight}>
                      Jelajahi katalog
                    </GlassButton>
                  ) : (
                    <>
                      <GlassButton to="/register" variant="primary" size="lg" rightIcon={ArrowRight}>
                        Buat akun gratis
                      </GlassButton>
                      <GlassButton to="/login" variant="glass" size="lg">
                        Coba akun demo
                      </GlassButton>
                    </>
                  )}
                </div>
              </div>
              <ul className="grid gap-3">
                {[
                  { icon: Zap, title: 'Checkout kilat', text: 'Virtual Account, E-Wallet, atau Bank Transfer.' },
                  { icon: ShieldCheck, title: 'Kepemilikan terjamin', text: 'Game langsung masuk Library setelah pembayaran berhasil.' },
                  { icon: Sparkles, title: 'Ulasan terverifikasi', text: 'Hanya pemilik game yang dapat memberi rating.' },
                ].map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-start gap-3.5 rounded-2xl bg-white/[0.035] p-4 ring-1 ring-white/[0.07] ring-inset">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#C85A32]/15 text-[#F2A07D] ring-1 ring-[#C85A32]/30 ring-inset">
                      <Icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-[14px] font-semibold text-white">{title}</span>
                      <span className="mt-0.5 block text-[13px] text-white/55">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </GlassPanel>
        </section>
      </div>
    </div>
  )
}

function SectionHeader({ id, eyebrow, title, description }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-[11.5px] font-semibold tracking-[0.18em] text-[#E58A63] uppercase">{eyebrow}</p>}
        <h2 id={id} className="text-[26px] leading-tight font-bold tracking-[-0.025em] text-white sm:text-[30px]">
          {title}
        </h2>
        {description && <p className="mt-1.5 text-[14px] text-white/50">{description}</p>}
      </div>
      <Link
        to="/catalog"
        className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-white/70 transition hover:text-white"
      >
        Lihat katalog
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  )
}
