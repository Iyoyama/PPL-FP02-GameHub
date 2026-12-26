import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Cpu,
  Gauge,
  HardDrive,
  Library,
  MemoryStick,
  Monitor,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  SearchX,
  EyeOff,
} from 'lucide-react'
import GlassButton from '../../components/common/GlassButton'
import GlassPanel from '../../components/common/GlassPanel'
import RatingStars from '../../components/common/RatingStars'
import EmptyState from '../../components/common/EmptyState'
import StatusBadge from '../../components/common/StatusBadge'
import ScreenshotGallery from '../../components/game/ScreenshotGallery'
import ReviewSection from '../../components/game/ReviewSection'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import formatCurrency, { formatLongDate, formatRating, isComingSoon } from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

const REQUIREMENT_ROWS = [
  { key: 'os', label: 'Sistem operasi', icon: Monitor },
  { key: 'processor', label: 'Prosesor', icon: Cpu },
  { key: 'memory', label: 'Memori', icon: MemoryStick },
  { key: 'graphics', label: 'Grafis', icon: Gauge },
  { key: 'storage', label: 'Penyimpanan', icon: HardDrive },
]

export default function GameDetailPage() {
  const { gameId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const { isAdmin } = useAuth()
  const { getGame, getGenreNames, getRating, isOwned, isInCart, addToCart } = useStore()

  const game = getGame(gameId)
  const owned = game ? isOwned(game.id) : false
  const available = game && (game.status === 'Published' || isAdmin || owned)

  if (!available) {
    return (
      <div className={`${CONTAINER} py-10`}>
        <EmptyState
          icon={SearchX}
          title="Game tidak ditemukan"
          description="Game ini mungkin sudah tidak tersedia atau belum dipublikasikan."
        >
          <GlassButton to="/catalog" variant="primary">
            Kembali ke katalog
          </GlassButton>
        </EmptyState>
      </div>
    )
  }

  const genres = getGenreNames(game)
  const rating = getRating(game.id)
  const comingSoon = isComingSoon(game)
  const inCart = isInCart(game.id)
  const images = [game.cover, ...(game.screenshots ?? []).filter(Boolean)]
  const paragraphs = String(game.description || '').split(/\n{2,}/)

  const handleAdd = () => {
    const res = addToCart(game.id)
    if (res.ok) {
      toast({
        type: 'success',
        title: 'Ditambahkan ke keranjang',
        description: `${game.title} · ${formatCurrency(game.price)}`,
        action: { label: 'Lihat', onClick: () => navigate('/cart') },
      })
      return
    }
    const messages = {
      auth: ['info', 'Masuk untuk melanjutkan', 'Login terlebih dahulu untuk menambahkan game ke keranjang.'],
      admin: ['warning', 'Mode administrator', 'Akun administrator tidak dapat melakukan pembelian.'],
      owned: ['warning', 'Game sudah dimiliki', 'Game yang sudah ada di Library tidak dapat dibeli kembali.'],
      duplicate: ['info', 'Sudah di keranjang', 'Game yang sama tidak dapat ditambahkan dua kali.'],
      unavailable: ['error', 'Game tidak tersedia', 'Hanya game berstatus Published yang dapat dibeli.'],
    }
    const [type, title, description] = messages[res.reason] ?? messages.unavailable
    toast({ type, title, description })
    if (res.reason === 'auth') navigate('/login', { state: { from: location.pathname } })
  }

  let cta
  if (comingSoon) {
    cta = (
      <GlassButton variant="subtle" size="lg" fullWidth disabled>
        Coming Soon
      </GlassButton>
    )
  } else if (isAdmin) {
    cta = (
      <>
        <GlassButton variant="subtle" size="lg" fullWidth disabled leftIcon={ShieldAlert} className="disabled:opacity-80">
          Mode Administrator
        </GlassButton>
        <p className="mt-2.5 text-center text-[12px] text-white/45">Akun administrator tidak dapat melakukan pembelian.</p>
      </>
    )
  } else if (owned) {
    cta = (
      <>
        <GlassButton variant="success" size="lg" fullWidth disabled leftIcon={BadgeCheck} className="disabled:opacity-100">
          Sudah Dimiliki (Owned)
        </GlassButton>
        <GlassButton to="/library" variant="ghost" size="sm" fullWidth leftIcon={Library} className="mt-2">
          Lihat di Game Library
        </GlassButton>
      </>
    )
  } else if (inCart) {
    cta = (
      <>
        <GlassButton variant="subtle" size="lg" fullWidth disabled leftIcon={Check} className="disabled:opacity-100">
          Sudah di Keranjang
        </GlassButton>
        <GlassButton to="/cart" variant="glass" size="md" fullWidth leftIcon={ShoppingCart} className="mt-2.5">
          Lihat keranjang
        </GlassButton>
      </>
    )
  } else if (game.status !== 'Published') {
    cta = (
      <GlassButton variant="subtle" size="lg" fullWidth disabled>
        Belum tersedia
      </GlassButton>
    )
  } else {
    cta = (
      <GlassButton variant="primary" size="lg" fullWidth leftIcon={ShoppingBag} onClick={handleAdd}>
        Add to Cart
      </GlassButton>
    )
  }

  return (
    <div className="pb-24">
      {/* Full-bleed banner, tucked under the translucent navbar */}
      <section className="relative -mt-[76px] h-[520px] w-full overflow-hidden sm:h-[560px] md:h-[600px]">
        <img
          src={game.cover}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[var(--pos)] md:object-center"
          style={{ '--pos': game.coverPosition }}
        />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[55%]">
          <div className="absolute inset-0 backdrop-blur-[6px] [mask-image:linear-gradient(0deg,#000_0%,#000_40%,transparent_100%)]" />
          <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(0deg,#000_0%,#000_20%,transparent_70%)]" />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,14,20,0.55)_0%,rgba(11,14,20,0)_28%,rgba(11,14,20,0.55)_62%,#0B0E14_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,14,20,0.85)_0%,rgba(11,14,20,0.35)_45%,rgba(11,14,20,0)_75%)]"
        />

        <div className={`${CONTAINER} relative flex h-full flex-col justify-end pb-10`}>
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[12.5px] text-white/55">
            <Link to="/catalog" className="hover:text-white">
              Catalog
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="truncate text-white/85">{game.title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            {genres.map((name) => (
              <span
                key={name}
                className="glass glass-edge relative inline-flex h-7 items-center rounded-full px-3 text-[11px] font-semibold tracking-[0.14em] text-white/85 uppercase"
              >
                {name}
              </span>
            ))}
            {game.status !== 'Published' && <StatusBadge status={game.status} />}
          </div>
          <h1 className="mt-4 max-w-[820px] text-[40px] leading-[1] font-bold tracking-[-0.04em] text-white sm:text-[56px] md:text-[68px]">
            {game.title}
          </h1>
          {game.tagline && <p className="mt-3 max-w-[560px] text-[15px] text-white/70 sm:text-[17px]">{game.tagline}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-white/60">
            <span>
              oleh <span className="font-semibold text-white">{game.developer}</span>
            </span>
            <a href="#ulasan" className="flex items-center gap-2 hover:text-white">
              <RatingStars value={rating.average} size={15} />
              <span className="font-semibold text-white">{rating.count ? formatRating(rating.average) : '–'}</span>
              <span>({rating.count} ulasan)</span>
            </a>
            {game.releaseDate && <span>Rilis {formatLongDate(game.releaseDate)}</span>}
          </div>
        </div>
      </section>

      <div className={`${CONTAINER} mt-10`}>
        {game.status !== 'Published' && isAdmin && (
          <p className="mb-8 flex items-center gap-2.5 rounded-2xl bg-white/[0.04] px-4 py-3 text-[13px] text-white/65 ring-1 ring-white/10 ring-inset">
            <EyeOff className="size-4 shrink-0" />
            Pratinjau admin — game berstatus Draft dan tidak terlihat di katalog customer.
          </p>
        )}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <aside className="lg:order-2">
            <GlassPanel className="p-5 sm:p-6 lg:sticky lg:top-[100px]">
              <div className="relative aspect-video overflow-hidden rounded-2xl ring-1 ring-white/10">
                <img src={game.cover} alt={`${game.title} cover`} className="h-full w-full object-cover" />
                {owned && <StatusBadge status="Owned" className="absolute top-3 left-3 backdrop-blur-md" />}
              </div>
              <p className="mt-5 text-[12.5px] text-white/50">Harga</p>
              <p className="mt-0.5 text-[32px] leading-none font-bold tracking-[-0.03em] text-white">
                {comingSoon ? 'Coming Soon' : formatCurrency(game.price)}
              </p>
              <div className="mt-5">{cta}</div>

              <dl className="mt-6 divide-y divide-white/[0.06] border-t border-white/[0.07] text-[13px]">
                {[
                  ['Developer', game.developer],
                  ['Publisher', game.publisher || game.developer],
                  ['Tanggal rilis', game.releaseDate ? formatLongDate(game.releaseDate) : '-'],
                  ['Genre', genres.join(', ') || '-'],
                  ['Rating usia', game.ageRating || '-'],
                  ['Bahasa', (game.languages ?? []).join(', ') || '-'],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-white/45">{label}</dt>
                    <dd className="text-right font-medium text-white/85">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[11.5px] leading-relaxed text-white/40">
                Produk digital. Game otomatis masuk ke Game Library setelah pembayaran berhasil.
              </p>
            </GlassPanel>
          </aside>

          <div className="flex min-w-0 flex-col gap-14 lg:order-1">
            <ScreenshotGallery images={images} title={game.title} />

            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-white">Tentang game ini</h2>
              <div className="mt-4 flex flex-col gap-4 text-[15px] leading-[1.75] text-white/70">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {game.features?.length > 0 && (
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {game.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 rounded-2xl bg-white/[0.03] p-3.5 text-[13.5px] text-white/80 ring-1 ring-white/[0.06] ring-inset">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#C85A32]/20 text-[#F2A07D]">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em] text-white">Kebutuhan sistem</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <RequirementCard title="Minimum" specs={game.minimumRequirements} />
                <RequirementCard title="Recommended" specs={game.recommendedRequirements} highlight />
              </div>
            </section>

            <ReviewSection game={game} onBuy={!owned && !inCart && game.status === 'Published' ? handleAdd : null} />
          </div>
        </div>
      </div>
    </div>
  )
}

function RequirementCard({ title, specs = {}, highlight = false }) {
  return (
    <GlassPanel className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-white">{title}</h3>
        {highlight && (
          <span className="rounded-full bg-[#C85A32]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F2A07D] ring-1 ring-[#C85A32]/30 ring-inset">
            Disarankan
          </span>
        )}
      </div>
      <dl className="mt-4 flex flex-col gap-3.5">
        {REQUIREMENT_ROWS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-white/50 ring-1 ring-white/[0.07] ring-inset">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-[11.5px] text-white/45">{label}</dt>
              <dd className="mt-0.5 text-[13.5px] font-medium text-white/85">{specs?.[key] || '-'}</dd>
            </div>
          </div>
        ))}
      </dl>
    </GlassPanel>
  )
}
