import { useMemo, useState } from 'react'
import { Eye, Receipt, Search } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import Avatar from '../../components/common/Avatar'
import Input from '../../components/common/Input'
import SegmentedControl from '../../components/common/SegmentedControl'
import EmptyState from '../../components/common/EmptyState'
import GameStack from '../../components/common/GameStack'
import TransactionDetailModal from '../../components/common/TransactionDetailModal'
import DataTable from '../../components/admin/DataTable'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import formatCurrency, { formatDateTime } from '../../utils/formatCurrency'

export default function TransactionManagementPage() {
  const { transactions } = useStore()
  const { getUser } = useAuth()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [detailId, setDetailId] = useState(null)

  const sorted = useMemo(() => [...transactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [transactions])
  const counts = { all: transactions.length, Success: 0, Pending: 0, Failed: 0 }
  transactions.forEach((t) => (counts[t.status] += 1))
  const revenue = transactions.filter((t) => t.status === 'Success').reduce((s, t) => s + t.total, 0)
  const pendingValue = transactions.filter((t) => t.status === 'Pending').reduce((s, t) => s + t.total, 0)

  const q = query.trim().toLowerCase().replace(/\s/g, '')
  const filtered = sorted.filter((t) => (!q || t.id.toLowerCase().includes(q)) && (status === 'all' || t.status === status))
  const detail = transactions.find((t) => t.id === detailId) ?? null

  const columns = [
    { key: 'id', header: 'ID', render: (t) => <span className="font-mono text-[13px] font-semibold text-white">{t.id}</span> },
    {
      key: 'buyer',
      header: 'Pembeli',
      render: (t) => {
        const u = getUser(t.userId)
        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar value={u?.avatar} name={u?.username} size={28} />
            <span className="truncate text-white/85">{u?.username ?? t.userId}</span>
          </div>
        )
      },
    },
    { key: 'games', header: 'Game', className: 'max-w-[240px]', render: (t) => <GameStack items={t.items} /> },
    { key: 'total', header: 'Total', render: (t) => <span className="font-semibold whitespace-nowrap text-white">{formatCurrency(t.total)}</span> },
    {
      key: 'method',
      header: 'Metode',
      render: (t) => (
        <span className="whitespace-nowrap">
          {t.paymentMethod}
          <span className="block text-[12px] text-white/40">{t.paymentChannel}</span>
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
    { key: 'date', header: 'Tanggal', render: (t) => <span className="whitespace-nowrap text-white/60">{formatDateTime(t.createdAt)}</span> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (t) => (
        <GlassButton variant="subtle" size="xs" leftIcon={Eye} onClick={() => setDetailId(t.id)}>
          Detail
        </GlassButton>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Operasional" title="Manajemen transaksi" description="Pantau seluruh transaksi platform beserta pembeli dan game yang dibeli." />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          ['Pendapatan (Success)', formatCurrency(revenue), 'text-[#6EE7B7]'],
          ['Menunggu pembayaran', formatCurrency(pendingValue), 'text-[#FCD34D]'],
          ['Transaksi gagal', `${counts.Failed} transaksi`, 'text-[#FCA5A5]'],
        ].map(([label, value, tone]) => (
          <GlassPanel key={label} className="px-5 py-4">
            <p className="text-[12px] text-white/45">{label}</p>
            <p className={`mt-1 text-[20px] font-bold tracking-[-0.02em] ${tone}`}>{value}</p>
          </GlassPanel>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Input
          className="flex-1"
          icon={Search}
          type="search"
          aria-label="Cari ID transaksi"
          placeholder="Cari ID transaksi, mis. TRX014"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SegmentedControl
          label="Filter status"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'all', label: 'Semua', count: counts.all },
            { value: 'Pending', label: 'Pending', count: counts.Pending, dot: 'bg-[#F59E0B]' },
            { value: 'Success', label: 'Success', count: counts.Success, dot: 'bg-[#10B981]' },
            { value: 'Failed', label: 'Failed', count: counts.Failed, dot: 'bg-[#EF4444]' },
          ]}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        minWidth={1040}
        emptyState={<EmptyState compact icon={Receipt} title="Transaksi tidak ditemukan" description="Periksa kembali ID transaksi atau ubah filter status." />}
      />

      <TransactionDetailModal
        open={Boolean(detail)}
        transaction={detail}
        buyer={detail ? getUser(detail.userId) : null}
        onClose={() => setDetailId(null)}
        footer={
          <GlassButton variant="ghost" onClick={() => setDetailId(null)}>
            Tutup
          </GlassButton>
        }
      />
    </div>
  )
}
