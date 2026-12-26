import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Library, Lock } from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import PageHeader from '../../components/common/PageHeader'
import Steps from '../../components/common/Steps'
import Avatar from '../../components/common/Avatar'
import StatusBadge from '../../components/common/StatusBadge'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import formatCurrency from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

export default function CheckoutPage() {
  const { cartItems, cartTotal, getGenreNames } = useStore()
  const { currentUser } = useAuth()
  const navigate = useNavigate()

  if (cartItems.length === 0) return <Navigate to="/cart" replace />

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <Steps current={1} className="mb-8 overflow-x-auto no-scrollbar" />
      <PageHeader eyebrow="Checkout" title="Ringkasan pesanan" description="Periksa kembali game dan akun pembeli sebelum melanjutkan ke pembayaran." />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          <GlassPanel className="p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-white">Daftar game ({cartItems.length})</h2>
            <ul className="mt-4 divide-y divide-white/[0.06]">
              {cartItems.map((g) => (
                <li key={g.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                  <img src={g.cover} alt="" className="h-14 w-24 shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-semibold text-white">{g.title}</p>
                    <p className="mt-0.5 truncate text-[11px] font-semibold tracking-[0.14em] text-white/40 uppercase">{getGenreNames(g).join(' · ')}</p>
                  </div>
                  <span className="text-[14.5px] font-semibold text-white/90">{formatCurrency(g.price)}</span>
                </li>
              ))}
            </ul>
          </GlassPanel>

          <GlassPanel className="p-5 sm:p-6">
            <h2 className="text-[15px] font-semibold text-white">Informasi akun pembeli</h2>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-3.5">
                <Avatar value={currentUser.avatar} name={currentUser.username} size={48} />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-white">{currentUser.username}</p>
                  <p className="truncate text-[13px] text-white/50">{currentUser.email}</p>
                </div>
              </div>
              <StatusBadge status={currentUser.role} />
            </div>
            <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-white/[0.035] p-3.5 text-[12.5px] leading-relaxed text-white/55 ring-1 ring-white/[0.07] ring-inset">
              <Library className="mt-px size-4 shrink-0 text-white/45" />
              Game akan otomatis ditambahkan ke Game Library akun ini setelah pembayaran berstatus Success.
            </p>
          </GlassPanel>
        </div>

        <aside>
          <GlassPanel className="p-6 lg:sticky lg:top-[100px]">
            <h2 className="text-[16px] font-semibold text-white">Total pembayaran</h2>
            <dl className="mt-5 flex flex-col gap-3 text-[13.5px]">
              <div className="flex justify-between">
                <dt className="text-white/55">Subtotal ({cartItems.length} game)</dt>
                <dd className="text-white/85">{formatCurrency(cartTotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/55">Biaya layanan</dt>
                <dd className="text-white/85">{formatCurrency(0)}</dd>
              </div>
            </dl>
            <div className="my-5 h-px bg-white/[0.08]" />
            <div className="flex items-end justify-between">
              <span className="text-[13.5px] text-white/60">Total</span>
              <span className="text-[26px] leading-none font-bold tracking-[-0.02em] text-white">{formatCurrency(cartTotal)}</span>
            </div>
            <GlassButton variant="primary" size="lg" fullWidth rightIcon={ArrowRight} onClick={() => navigate('/payment')} className="mt-6">
              Continue to Payment
            </GlassButton>
            <GlassButton to="/cart" variant="ghost" size="sm" fullWidth leftIcon={ArrowLeft} className="mt-2">
              Kembali ke keranjang
            </GlassButton>
            <p className="mt-5 flex items-center justify-center gap-1.5 text-[11.5px] text-white/40">
              <Lock className="size-3" /> Simulasi pembayaran — tanpa transaksi uang sungguhan
            </p>
          </GlassPanel>
        </aside>
      </div>
    </div>
  )
}
