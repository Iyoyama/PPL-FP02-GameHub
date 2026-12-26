import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Info, ShoppingBag, Trash2 } from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import Steps from '../../components/common/Steps'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import formatCurrency from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

export default function CartPage() {
  const { cartItems, cartTotal, removeFromCart, addToCart, getGenreNames } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  const remove = (game) => {
    removeFromCart(game.id)
    toast({
      type: 'info',
      title: 'Dihapus dari keranjang',
      description: game.title,
      action: { label: 'Urungkan', onClick: () => addToCart(game.id) },
    })
  }

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <Steps current={0} className="mb-8 overflow-x-auto no-scrollbar" />
      <PageHeader
        eyebrow="Keranjang"
        title="Keranjang belanja"
        description={cartItems.length ? `${cartItems.length} game siap untuk checkout.` : 'Belum ada game di keranjang.'}
      />

      {cartItems.length === 0 ? (
        <GlassPanel className="mt-8 px-6">
          <EmptyState
            icon={ShoppingBag}
            title="Keranjang masih kosong"
            description="Temukan game favoritmu di katalog lalu tambahkan ke keranjang untuk mulai berbelanja."
          >
            <GlassButton to="/catalog" variant="primary" rightIcon={ArrowRight}>
              Buka katalog
            </GlassButton>
          </EmptyState>
        </GlassPanel>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <ul className="flex flex-col gap-3">
            {cartItems.map((game) => (
              <li key={game.id}>
                <GlassPanel className="flex flex-col gap-4 p-3.5 sm:flex-row sm:items-center sm:p-4">
                  <Link to={`/games/${game.id}`} className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-[180px]">
                    <img src={game.cover} alt={game.title} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
                  </Link>
                  <div className="min-w-0 flex-1 px-1 sm:px-0">
                    <Link to={`/games/${game.id}`} className="text-[16px] font-semibold tracking-[-0.01em] text-white hover:text-[#F2A07D]">
                      {game.title}
                    </Link>
                    <p className="mt-1 text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">{getGenreNames(game).join(' · ')}</p>
                    <p className="mt-1.5 text-[12.5px] text-white/45">{game.developer}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 px-1 sm:flex-col sm:items-end sm:px-0">
                    <span className="text-[17px] font-bold text-white">{formatCurrency(game.price)}</span>
                    <GlassButton variant="ghost" size="xs" leftIcon={Trash2} onClick={() => remove(game)} className="text-[#FCA5A5] hover:bg-[#EF4444]/10 hover:text-[#FECACA]">
                      Hapus
                    </GlassButton>
                  </div>
                </GlassPanel>
              </li>
            ))}
          </ul>

          <aside>
            <GlassPanel className="p-6 lg:sticky lg:top-[100px]">
              <h2 className="text-[16px] font-semibold text-white">Ringkasan</h2>
              <dl className="mt-5 flex flex-col gap-3 text-[13.5px]">
                {cartItems.map((g) => (
                  <div key={g.id} className="flex justify-between gap-4">
                    <dt className="truncate text-white/55">{g.title}</dt>
                    <dd className="shrink-0 text-white/85">{formatCurrency(g.price)}</dd>
                  </div>
                ))}
              </dl>
              <div className="my-5 h-px bg-white/[0.08]" />
              <div className="flex items-end justify-between">
                <span className="text-[13.5px] text-white/60">Total ({cartItems.length} game)</span>
                <span className="text-[26px] leading-none font-bold tracking-[-0.02em] text-white">{formatCurrency(cartTotal)}</span>
              </div>
              <GlassButton variant="primary" size="lg" fullWidth rightIcon={ArrowRight} onClick={() => navigate('/checkout')} className="mt-6">
                Checkout
              </GlassButton>
              <GlassButton to="/catalog" variant="ghost" size="sm" fullWidth className="mt-2">
                Lanjut belanja
              </GlassButton>
              <p className="mt-5 flex items-start gap-2 text-[12px] leading-relaxed text-white/40">
                <Info className="mt-px size-3.5 shrink-0" />
                Setiap game hanya dapat dibeli satu kali. Game yang sudah dimiliki otomatis dikeluarkan dari keranjang.
              </p>
            </GlassPanel>
          </aside>
        </div>
      )}
    </div>
  )
}
