import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, Receipt, RotateCcw } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import EmptyState from '../../components/common/EmptyState'
import SegmentedControl from '../../components/common/SegmentedControl'
import TransactionDetailModal from '../../components/common/TransactionDetailModal'
import GameStack from '../../components/common/GameStack'
import DataTable from '../../components/admin/DataTable'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import formatCurrency, { formatDateTime } from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'

export default function TransactionHistoryPage() {
  const { userTransactions, addToCart, isOwned } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [status, setStatus] = useState('all')
  const [detailId, setDetailId] = useState(null)

  const counts = useMemo(() => {
    const c = { all: userTransactions.length, Success: 0, Pending: 0, Failed: 0 }
    userTransactions.forEach((t) => (c[t.status] += 1))
    return c
  }, [userTransactions])

  const list = status === 'all' ? userTransactions : userTransactions.filter((t) => t.status === status)
  const detail = userTransactions.find((t) => t.id === detailId) ?? null
  const detailHasOwned = detail?.items.some((i) => isOwned(i.gameId))

  const rebuy = (txn) => {
    let added = 0
    txn.items.forEach((i) => {
      if (addToCart(i.gameId).ok) added += 1
    })
    setDetailId(null)
    toast({
      type: added ? 'success' : 'info',
      title: added ? `${added} game kembali ke keranjang` : 'Game sudah ada di keranjang atau dimiliki',
    })
    navigate('/cart')
  }

  const columns = [
    { key: 'id', header: 'ID', render: (t) => <span className="font-mono text-[13px] font-semibold text-white">{t.id}</span> },
    { key: 'date', header: 'Tanggal', render: (t) => <span className="whitespace-nowrap text-white/65">{formatDateTime(t.createdAt)}</span> },
    { key: 'game', header: 'Game', className: 'max-w-[260px]', render: (t) => <GameStack items={t.items} /> },
    { key: 'total', header: 'Total', render: (t) => <span className="font-semibold whitespace-nowrap text-white">{formatCurrency(t.total)}</span> },
    {
      key: 'method',
      header: 'Metode Pembayaran',
      render: (t) => (
        <span className="whitespace-nowrap">
          {t.paymentMethod}
          <span className="block text-[12px] text-white/40">{t.paymentChannel}</span>
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (t) => <StatusBadge status={t.status} /> },
    {
      key: 'action',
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
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <PageHeader
        eyebrow="Transaksi"
        title="Riwayat transaksi"
        description="Semua pembelian kamu — berhasil, menunggu pembayaran, maupun gagal."
      />

      <SegmentedControl
        className="mt-8"
        label="Filter status transaksi"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'Semua', count: counts.all },
          { value: 'Success', label: 'Success', count: counts.Success, dot: 'bg-[#10B981]' },
          { value: 'Pending', label: 'Pending', count: counts.Pending, dot: 'bg-[#F59E0B]' },
          { value: 'Failed', label: 'Failed', count: counts.Failed, dot: 'bg-[#EF4444]' },
        ]}
      />

      <div className="mt-6">
        {list.length === 0 ? (
          <GlassPanel className="px-6">
            <EmptyState
              icon={Receipt}
              title={userTransactions.length ? 'Tidak ada transaksi dengan status ini' : 'Belum ada transaksi'}
              description={userTransactions.length ? 'Pilih filter lain untuk melihat transaksi.' : 'Transaksi akan muncul di sini setelah kamu melakukan checkout.'}
            >
              {!userTransactions.length && (
                <GlassButton to="/catalog" variant="primary" rightIcon={ArrowRight}>
                  Mulai belanja
                </GlassButton>
              )}
            </EmptyState>
          </GlassPanel>
        ) : (
          <>
            <div className="hidden md:block">
              <DataTable key={status} columns={columns} data={list} pageSize={8} minWidth={860} />
            </div>
            <ul className="flex flex-col gap-3 md:hidden">
              {list.map((t) => (
                <li key={t.id}>
                  <GlassPanel as="button" type="button" onClick={() => setDetailId(t.id)} className="block w-full p-4 text-left">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[13px] font-semibold text-white">{t.id}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <div className="mt-3">
                      <GameStack items={t.items} />
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3 text-[12.5px] text-white/50">
                      <span>
                        {formatDateTime(t.createdAt)}
                        <span className="block">
                          {t.paymentMethod} · {t.paymentChannel}
                        </span>
                      </span>
                      <span className="text-[15px] font-semibold text-white">{formatCurrency(t.total)}</span>
                    </div>
                  </GlassPanel>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <TransactionDetailModal
        open={Boolean(detail)}
        transaction={detail}
        onClose={() => setDetailId(null)}
        footer={
          detail && (
            <>
              <GlassButton variant="ghost" onClick={() => setDetailId(null)}>
                Tutup
              </GlassButton>
              {detail.status === 'Pending' && !detailHasOwned && (
                <GlassButton variant="primary" rightIcon={ArrowRight} onClick={() => navigate(`/payment?trx=${detail.id}`)}>
                  Lanjutkan Pembayaran
                </GlassButton>
              )}
              {detail.status === 'Failed' && !detail.items.every((i) => isOwned(i.gameId)) && (
                <GlassButton variant="primary" leftIcon={RotateCcw} onClick={() => rebuy(detail)}>
                  Beli lagi
                </GlassButton>
              )}
            </>
          )
        }
      />
    </div>
  )
}
