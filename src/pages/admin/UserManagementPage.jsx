import { useMemo, useState } from 'react'
import { Ban, Eye, Search, UserCheck, Users } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import Avatar from '../../components/common/Avatar'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import ModalDialog from '../../components/common/ModalDialog'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import DataTable from '../../components/admin/DataTable'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import formatCurrency, { formatDate, formatLongDate } from '../../utils/formatCurrency'

export default function UserManagementPage() {
  const { users, currentUser, setUserStatus } = useAuth()
  const { transactions, reviews, getOwnedGameIds, getGame } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [detailId, setDetailId] = useState(null)
  const [suspending, setSuspending] = useState(null)

  const stats = useMemo(() => {
    const map = new Map()
    users.forEach((u) => {
      const txns = transactions.filter((t) => t.userId === u.id)
      map.set(u.id, {
        txns,
        owned: getOwnedGameIds(u.id),
        spent: txns.filter((t) => t.status === 'Success').reduce((s, t) => s + t.total, 0),
        reviews: reviews.filter((r) => r.userId === u.id).length,
      })
    })
    return map
  }, [users, transactions, reviews, getOwnedGameIds])

  const q = query.trim().toLowerCase()
  const filtered = users.filter(
    (u) =>
      (!q || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (!role || u.role === role) &&
      (!status || u.status === status),
  )

  const detail = users.find((u) => u.id === detailId) ?? null
  const detailStats = detail ? stats.get(detail.id) : null

  const applyStatus = (user, next) => {
    setUserStatus(user.id, next)
    toast({
      type: next === 'Active' ? 'success' : 'warning',
      title: next === 'Active' ? 'Akun diaktifkan' : 'Akun ditangguhkan',
      description: next === 'Active' ? `${user.username} dapat login kembali.` : `${user.username} tidak dapat login sampai diaktifkan kembali.`,
    })
  }

  const requestToggle = (user) => {
    if (user.status === 'Active') setSuspending(user)
    else applyStatus(user, 'Active')
  }

  const canToggle = (u) => u.id !== currentUser.id && u.role !== 'Administrator'

  const columns = [
    {
      key: 'user',
      header: 'Pengguna',
      render: (u) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar value={u.avatar} name={u.username} size={36} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">
              {u.username}
              {u.id === currentUser.id && <span className="ml-1.5 text-[11.5px] font-medium text-white/40">(kamu)</span>}
            </p>
            <p className="truncate text-[12px] text-white/45">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (u) => <StatusBadge status={u.role} /> },
    { key: 'status', header: 'Status', render: (u) => <StatusBadge status={u.status} /> },
    { key: 'joined', header: 'Bergabung', render: (u) => <span className="whitespace-nowrap text-white/60">{formatDate(u.joinedAt)}</span> },
    { key: 'owned', header: 'Game', render: (u) => <span className="tabular-nums">{stats.get(u.id)?.owned.length ?? 0}</span> },
    { key: 'txns', header: 'Transaksi', render: (u) => <span className="tabular-nums">{stats.get(u.id)?.txns.length ?? 0}</span> },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (u) => (
        <div className="flex justify-end gap-1.5">
          <GlassButton variant="subtle" size="xs" leftIcon={Eye} onClick={() => setDetailId(u.id)}>
            Detail
          </GlassButton>
          {canToggle(u) && (
            <GlassButton
              variant={u.status === 'Active' ? 'danger' : 'success'}
              size="xs"
              leftIcon={u.status === 'Active' ? Ban : UserCheck}
              onClick={() => requestToggle(u)}
            >
              {u.status === 'Active' ? 'Suspend' : 'Aktifkan'}
            </GlassButton>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Operasional" title="Manajemen pengguna" description="Lihat detail akun, role, dan ubah status akun secara simulasi." />

      <div className="flex flex-col gap-3 md:flex-row">
        <Input
          className="flex-1"
          icon={Search}
          type="search"
          aria-label="Cari pengguna"
          placeholder="Cari username atau email…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3 md:flex">
          <Select aria-label="Filter role" value={role} onChange={(e) => setRole(e.target.value)} className="md:w-[180px]">
            <option value="">Semua role</option>
            <option value="Customer">Customer</option>
            <option value="Administrator">Administrator</option>
          </Select>
          <Select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)} className="md:w-[170px]">
            <option value="">Semua status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        minWidth={900}
        emptyState={<EmptyState compact icon={Users} title="Pengguna tidak ditemukan" description="Coba kata kunci atau filter lain." />}
      />

      <ModalDialog
        open={Boolean(detail)}
        onClose={() => setDetailId(null)}
        size="md"
        title="Detail pengguna"
        footer={
          detail && (
            <>
              <GlassButton variant="ghost" onClick={() => setDetailId(null)}>
                Tutup
              </GlassButton>
              {canToggle(detail) && (
                <GlassButton
                  variant={detail.status === 'Active' ? 'danger' : 'success'}
                  leftIcon={detail.status === 'Active' ? Ban : UserCheck}
                  onClick={() => requestToggle(detail)}
                >
                  {detail.status === 'Active' ? 'Suspend akun' : 'Aktifkan akun'}
                </GlassButton>
              )}
            </>
          )
        }
      >
        {detail && detailStats && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar value={detail.avatar} name={detail.username} size={60} />
              <div className="min-w-0">
                <p className="truncate text-[18px] font-bold text-white">{detail.username}</p>
                <p className="truncate text-[13px] text-white/50">{detail.email}</p>
                <div className="mt-2 flex gap-2">
                  <StatusBadge status={detail.role} />
                  <StatusBadge status={detail.status} />
                </div>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Game dimiliki', detailStats.owned.length],
                ['Transaksi', detailStats.txns.length],
                ['Ulasan', detailStats.reviews],
                ['Total belanja', formatCurrency(detailStats.spent)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/[0.07] ring-inset">
                  <dt className="text-[11.5px] text-white/45">{label}</dt>
                  <dd className="mt-1 truncate text-[15px] font-semibold text-white">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <p className="text-white/45">ID pengguna</p>
                <p className="mt-0.5 font-mono text-white/85">{detail.id}</p>
              </div>
              <div>
                <p className="text-white/45">Bergabung</p>
                <p className="mt-0.5 text-white/85">{formatLongDate(detail.joinedAt)}</p>
              </div>
            </div>
            {detailStats.owned.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">Game Library</p>
                <div className="flex flex-wrap gap-2">
                  {detailStats.owned.map((id) => {
                    const g = getGame(id)
                    return (
                      <span key={id} className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] py-1 pr-3 pl-1 text-[12.5px] text-white/80 ring-1 ring-white/10 ring-inset">
                        {g && <img src={g.cover} alt="" className="size-6 rounded-full object-cover" />}
                        {g?.title ?? id}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
            {detailStats.txns.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">Transaksi terbaru</p>
                <ul className="divide-y divide-white/[0.06] rounded-2xl bg-white/[0.025] ring-1 ring-white/[0.07] ring-inset">
                  {[...detailStats.txns]
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                    .slice(0, 4)
                    .map((t) => (
                      <li key={t.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]">
                        <span className="font-mono text-white/80">{t.id}</span>
                        <span className="hidden truncate text-white/50 sm:block">{t.items.map((i) => i.title).join(', ')}</span>
                        <StatusBadge status={t.status} size="xs" />
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(suspending)}
        onClose={() => setSuspending(null)}
        onConfirm={() => {
          applyStatus(suspending, 'Suspended')
          setSuspending(null)
        }}
        title={`Tangguhkan ${suspending?.username ?? 'akun'}?`}
        description="Pengguna tidak akan bisa login sampai akunnya diaktifkan kembali. Data transaksi dan Library tetap tersimpan."
        confirmLabel="Ya, suspend"
      />
    </div>
  )
}
