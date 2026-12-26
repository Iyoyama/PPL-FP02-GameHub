import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, Gamepad2, MessageSquareText, Receipt, Star, Users } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import Avatar from '../../components/common/Avatar'
import StatCard from '../../components/admin/StatCard'
import SalesChart from '../../components/admin/SalesChart'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import formatCurrency, { formatDateTime, formatLongDate, formatNumber, formatRating } from '../../utils/formatCurrency'

export default function AdminDashboardPage() {
  const { games, transactions, reviews, getRating, getGenreNames } = useStore()
  const { users, getUser, currentUser } = useAuth()

  const published = games.filter((g) => g.status === 'Published')
  const byStatus = { Success: 0, Pending: 0, Failed: 0 }
  transactions.forEach((t) => (byStatus[t.status] += 1))
  const revenue = transactions.filter((t) => t.status === 'Success').reduce((s, t) => s + t.total, 0)
  const customers = users.filter((u) => u.role === 'Customer')
  const activeCustomers = customers.filter((u) => u.status === 'Active').length
  const hidden = reviews.filter((r) => r.hidden).length
  const recent = [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  const available = [...published].sort((a, b) => b.sales - a.sales).slice(0, 6)
  const successRate = transactions.length ? Math.round((byStatus.Success / transactions.length) * 100) : 0

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Admin Panel"
        title={`Halo, ${currentUser.username}`}
        description={`Ringkasan aktivitas GameHub per ${formatLongDate(new Date())}.`}
        actions={
          <GlassButton to="/admin/games" variant="primary" rightIcon={ArrowRight}>
            Kelola game
          </GlassButton>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard icon={Gamepad2} label="Total Game" value={games.length} hint={`${published.length} Published · ${games.length - published.length} Draft`} />
        <StatCard icon={Users} tone="blue" label="Total Pengguna" value={users.length} hint={`${activeCustomers} customer aktif`} />
        <StatCard icon={Receipt} tone="amber" label="Total Transaksi" value={transactions.length} hint={`${byStatus.Pending} pending · ${byStatus.Failed} gagal`} />
        <StatCard icon={CircleCheck} tone="emerald" label="Transaksi Berhasil" value={byStatus.Success} hint={`Pendapatan ${formatCurrency(revenue)}`} />
        <StatCard icon={MessageSquareText} tone="violet" label="Total Review" value={reviews.length} hint={`${hidden} disembunyikan`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <SalesChart transactions={transactions} />

        <GlassPanel className="p-5 sm:p-6">
          <p className="text-[13px] font-medium text-white/55">Status transaksi</p>
          <p className="mt-1.5 text-[26px] font-bold tracking-[-0.025em] text-white">{successRate}% berhasil</p>
          <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
            {[
              ['Success', '#10B981'],
              ['Pending', '#F59E0B'],
              ['Failed', '#EF4444'],
            ].map(([s, color]) => (
              <span key={s} style={{ width: `${transactions.length ? (byStatus[s] / transactions.length) * 100 : 0}%`, background: color }} />
            ))}
          </div>
          <ul className="mt-6 flex flex-col gap-3">
            {['Success', 'Pending', 'Failed'].map((s) => (
              <li key={s} className="flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3 ring-1 ring-white/[0.06] ring-inset">
                <StatusBadge status={s} />
                <span className="text-[13px] text-white/55">
                  <span className="text-[16px] font-semibold text-white tabular-nums">{byStatus[s]}</span> transaksi
                </span>
              </li>
            ))}
          </ul>
          <GlassButton to="/admin/transactions" variant="subtle" size="sm" fullWidth className="mt-5">
            Lihat semua transaksi
          </GlassButton>
        </GlassPanel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel className="p-5 sm:p-6">
          <PanelHeader title="Transaksi terbaru" to="/admin/transactions" />
          <ul className="mt-4 divide-y divide-white/[0.06]">
            {recent.map((t) => {
              const buyer = getUser(t.userId)
              return (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <Avatar value={buyer?.avatar} name={buyer?.username} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-white">
                      {buyer?.username ?? 'Pengguna'} <span className="font-mono text-[12px] text-white/40">· {t.id}</span>
                    </p>
                    <p className="truncate text-[12px] text-white/45">
                      {t.items.map((i) => i.title).join(', ')} · {formatDateTime(t.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-[13.5px] font-semibold text-white">{formatCurrency(t.total)}</span>
                    <StatusBadge status={t.status} size="xs" />
                  </div>
                </li>
              )
            })}
          </ul>
        </GlassPanel>

        <GlassPanel className="p-5 sm:p-6">
          <PanelHeader title="Game tersedia" to="/admin/games" />
          <ul className="mt-4 divide-y divide-white/[0.06]">
            {available.map((g) => {
              const r = getRating(g.id)
              return (
                <li key={g.id} className="flex items-center gap-3 py-3">
                  <img src={g.cover} alt="" className="h-10 w-16 shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/games/${g.id}`} className="block truncate text-[13.5px] font-medium text-white hover:text-[#F2A07D]">
                      {g.title}
                    </Link>
                    <p className="truncate text-[12px] text-white/45">
                      {getGenreNames(g).join(' · ')} · {formatNumber(g.sales)} terjual
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-[13.5px] font-semibold text-white">{formatCurrency(g.price)}</span>
                    <span className="inline-flex items-center gap-1 text-[12px] text-white/55">
                      <Star className="size-3 fill-[#F59E0B] text-[#F59E0B]" />
                      {r.count ? formatRating(r.average) : '–'}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </GlassPanel>
      </div>
    </div>
  )
}

function PanelHeader({ title, to }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[15px] font-semibold text-white">{title}</h2>
      <Link to={to} className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-white/55 hover:text-white">
        Lihat semua <ArrowRight className="size-3.5" />
      </Link>
    </div>
  )
}
