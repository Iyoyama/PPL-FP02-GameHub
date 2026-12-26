import { useMemo, useState } from 'react'
import { Eye, EyeOff, MessageSquareText, RotateCcw, Search } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import RatingStars from '../../components/common/RatingStars'
import Avatar from '../../components/common/Avatar'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import SegmentedControl from '../../components/common/SegmentedControl'
import ModalDialog from '../../components/common/ModalDialog'
import EmptyState from '../../components/common/EmptyState'
import DataTable from '../../components/admin/DataTable'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import { formatDate, formatDateTime } from '../../utils/formatCurrency'

export default function ReviewModerationPage() {
  const { reviews, getGame, setReviewHidden } = useStore()
  const { getUser } = useAuth()
  const { toast } = useToast()
  const [filter, setFilter] = useState('all')
  const [rating, setRating] = useState('')
  const [query, setQuery] = useState('')
  const [detailId, setDetailId] = useState(null)

  const sorted = useMemo(() => [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [reviews])
  const q = query.trim().toLowerCase()
  const filtered = sorted.filter((r) => {
    if (filter === 'visible' && r.hidden) return false
    if (filter === 'hidden' && !r.hidden) return false
    if (rating && r.rating !== Number(rating)) return false
    if (!q) return true
    const game = getGame(r.gameId)
    const user = getUser(r.userId)
    return (
      r.comment.toLowerCase().includes(q) ||
      game?.title.toLowerCase().includes(q) ||
      user?.username.toLowerCase().includes(q)
    )
  })

  const hiddenCount = reviews.filter((r) => r.hidden).length
  const detail = reviews.find((r) => r.id === detailId) ?? null

  const toggle = (review) => {
    const next = !review.hidden
    setReviewHidden(review.id, next)
    toast({
      type: next ? 'warning' : 'success',
      title: next ? 'Ulasan disembunyikan' : 'Ulasan ditampilkan kembali',
      description: next ? 'Ulasan tidak lagi tampil di halaman game customer.' : 'Ulasan kembali terlihat oleh semua pengguna.',
    })
  }

  const columns = [
    {
      key: 'game',
      header: 'Game',
      render: (r) => {
        const g = getGame(r.gameId)
        return (
          <div className="flex min-w-0 items-center gap-3">
            {g && <img src={g.cover} alt="" className="h-9 w-14 shrink-0 rounded-lg object-cover ring-1 ring-white/10" />}
            <span className="truncate font-semibold text-white">{g?.title ?? 'Game dihapus'}</span>
          </div>
        )
      },
    },
    {
      key: 'user',
      header: 'Pengguna',
      render: (r) => {
        const u = getUser(r.userId)
        return (
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar value={u?.avatar} name={u?.username} size={28} />
            <span className="truncate text-white/85">{u?.username ?? 'Pengguna'}</span>
          </div>
        )
      },
    },
    { key: 'rating', header: 'Rating', render: (r) => <RatingStars value={r.rating} size={13} /> },
    {
      key: 'comment',
      header: 'Komentar',
      className: 'max-w-[320px]',
      render: (r) => <p className={`line-clamp-2 ${r.hidden ? 'text-white/40 line-through decoration-white/20' : 'text-white/70'}`}>{r.comment}</p>,
    },
    { key: 'date', header: 'Tanggal', render: (r) => <span className="whitespace-nowrap text-white/55">{formatDate(r.createdAt)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.hidden ? 'Hidden' : 'Visible'} /> },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <GlassButton variant="ghost" size="icon-sm" leftIcon={Eye} aria-label="Lihat detail ulasan" title="Detail" onClick={() => setDetailId(r.id)} />
          <GlassButton
            variant={r.hidden ? 'success' : 'danger'}
            size="xs"
            leftIcon={r.hidden ? RotateCcw : EyeOff}
            onClick={() => toggle(r)}
          >
            {r.hidden ? 'Tampilkan' : 'Sembunyikan'}
          </GlassButton>
        </div>
      ),
    },
  ]

  const detailGame = detail ? getGame(detail.gameId) : null
  const detailUser = detail ? getUser(detail.userId) : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Komunitas"
        title="Moderasi review"
        description="Sembunyikan ulasan yang melanggar pedoman. Ulasan tersembunyi langsung hilang dari tampilan customer."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <Input
          className="flex-1"
          icon={Search}
          type="search"
          aria-label="Cari ulasan"
          placeholder="Cari komentar, game, atau pengguna…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SegmentedControl
            label="Filter visibilitas"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Semua', count: reviews.length },
              { value: 'visible', label: 'Tampil', count: reviews.length - hiddenCount, dot: 'bg-[#10B981]' },
              { value: 'hidden', label: 'Disembunyikan', count: hiddenCount, dot: 'bg-white/45' },
            ]}
          />
          <Select aria-label="Filter rating" value={rating} onChange={(e) => setRating(e.target.value)} className="sm:w-[150px]">
            <option value="">Semua rating</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} bintang
              </option>
            ))}
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        minWidth={1060}
        rowClassName={(r) => (r.hidden ? 'bg-white/[0.012]' : '')}
        emptyState={<EmptyState compact icon={MessageSquareText} title="Tidak ada ulasan" description="Tidak ada ulasan yang cocok dengan filter." />}
      />

      <ModalDialog
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        size="md"
        title="Detail ulasan"
        description={detail ? `ID ${detail.id}` : undefined}
        footer={
          detail && (
            <>
              <GlassButton variant="ghost" onClick={() => setDetailId(null)}>
                Tutup
              </GlassButton>
              <GlassButton variant={detail.hidden ? 'success' : 'danger'} leftIcon={detail.hidden ? RotateCcw : EyeOff} onClick={() => toggle(detail)}>
                {detail.hidden ? 'Tampilkan (Restore)' : 'Sembunyikan (Hide)'}
              </GlassButton>
            </>
          )
        }
      >
        {detail && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/[0.07] ring-inset">
              {detailGame && <img src={detailGame.cover} alt="" className="h-12 w-20 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-white">{detailGame?.title ?? 'Game dihapus'}</p>
                <p className="text-[12px] text-white/45">{detailGame?.developer}</p>
              </div>
              <StatusBadge status={detail.hidden ? 'Hidden' : 'Visible'} />
            </div>
            <div className="flex items-center gap-3">
              <Avatar value={detailUser?.avatar} name={detailUser?.username} size={40} />
              <div>
                <p className="text-[14px] font-semibold text-white">{detailUser?.username ?? 'Pengguna'}</p>
                <p className="text-[12px] text-white/45">{detailUser?.email}</p>
              </div>
              <RatingStars value={detail.rating} size={16} className="ml-auto" />
            </div>
            <p className="rounded-2xl bg-white/[0.025] p-4 text-[14px] leading-relaxed whitespace-pre-line text-white/80 ring-1 ring-white/[0.06] ring-inset">
              {detail.comment}
            </p>
            <div className="grid grid-cols-2 gap-3 text-[12.5px]">
              <div>
                <p className="text-white/45">Dibuat</p>
                <p className="mt-0.5 text-white/80">{formatDateTime(detail.createdAt)}</p>
              </div>
              <div>
                <p className="text-white/45">Diperbarui</p>
                <p className="mt-0.5 text-white/80">{formatDateTime(detail.updatedAt)}</p>
              </div>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  )
}
