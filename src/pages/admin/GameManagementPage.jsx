import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Gamepad2, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassButton from '../../components/common/GlassButton'
import StatusBadge from '../../components/common/StatusBadge'
import Input from '../../components/common/Input'
import Select from '../../components/common/Select'
import Switch from '../../components/common/Switch'
import SegmentedControl from '../../components/common/SegmentedControl'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import DataTable from '../../components/admin/DataTable'
import GameFormModal from '../../components/admin/GameFormModal'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import formatCurrency, { formatNumber, formatRating } from '../../utils/formatCurrency'

export default function GameManagementPage() {
  const { games, categories, getGenreNames, getRating, addGame, updateGame, deleteGame, toggleGameStatus } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [genre, setGenre] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return games.filter(
      (g) =>
        (!q || g.title.toLowerCase().includes(q) || g.developer.toLowerCase().includes(q)) &&
        (status === 'all' || g.status === status) &&
        (!genre || g.genres.includes(genre)),
    )
  }, [games, query, status, genre])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (game) => {
    setEditing(game)
    setFormOpen(true)
  }

  const handleSubmit = (data) => {
    if (editing) {
      updateGame(editing.id, data)
      toast({ type: 'success', title: 'Game diperbarui', description: `${data.title} berhasil disimpan.` })
    } else {
      addGame(data)
      toast({
        type: 'success',
        title: 'Game ditambahkan',
        description: data.status === 'Published' ? `${data.title} kini tampil di katalog.` : `${data.title} disimpan sebagai Draft.`,
      })
    }
    setFormOpen(false)
  }

  const handleToggle = (game) => {
    toggleGameStatus(game.id)
    const next = game.status === 'Published' ? 'Draft' : 'Published'
    toast({
      type: next === 'Published' ? 'success' : 'info',
      title: `${game.title} → ${next}`,
      description: next === 'Published' ? 'Game kini tampil di katalog customer.' : 'Game disembunyikan dari katalog customer.',
    })
  }

  const confirmDelete = () => {
    deleteGame(deleting.id)
    toast({ type: 'info', title: 'Game dihapus', description: `${deleting.title} telah dihapus dari katalog.` })
    setDeleting(null)
  }

  const counts = {
    all: games.length,
    Published: games.filter((g) => g.status === 'Published').length,
    Draft: games.filter((g) => g.status === 'Draft').length,
  }

  const columns = [
    {
      key: 'game',
      header: 'Game',
      render: (g) => (
        <div className="flex min-w-0 items-center gap-3">
          <img src={g.cover} alt="" className="h-11 w-[72px] shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{g.title}</p>
            <p className="truncate text-[12px] text-white/45">{g.developer}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'genre',
      header: 'Genre',
      render: (g) => {
        const names = getGenreNames(g)
        return (
          <div className="flex flex-wrap gap-1">
            {names.slice(0, 2).map((n) => (
              <span key={n} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11.5px] text-white/70 ring-1 ring-white/10 ring-inset">
                {n}
              </span>
            ))}
            {names.length > 2 && <span className="text-[11.5px] text-white/40">+{names.length - 2}</span>}
            {names.length === 0 && <span className="text-[12px] text-white/35">—</span>}
          </div>
        )
      },
    },
    { key: 'price', header: 'Harga', render: (g) => <span className="font-semibold whitespace-nowrap text-white">{formatCurrency(g.price)}</span> },
    {
      key: 'rating',
      header: 'Rating',
      render: (g) => {
        const r = getRating(g.id)
        return (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Star className="size-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            {r.count ? formatRating(r.average) : '–'}
            <span className="text-[12px] text-white/40">({r.count})</span>
          </span>
        )
      },
    },
    { key: 'sales', header: 'Terjual', render: (g) => <span className="tabular-nums">{formatNumber(g.sales)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (g) => (
        <div className="flex items-center gap-2.5">
          <Switch size="sm" checked={g.status === 'Published'} onChange={() => handleToggle(g)} label={`Ubah status ${g.title}`} />
          <StatusBadge status={g.status} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (g) => (
        <div className="flex justify-end gap-1">
          <Link
            to={`/games/${g.id}`}
            aria-label={`Lihat ${g.title}`}
            title="Lihat halaman game"
            className="grid size-8 place-items-center rounded-full text-white/50 transition hover:bg-white/[0.07] hover:text-white"
          >
            <ExternalLink className="size-4" />
          </Link>
          <GlassButton variant="ghost" size="icon-sm" leftIcon={Pencil} aria-label={`Edit ${g.title}`} title="Edit" onClick={() => openEdit(g)} />
          <GlassButton
            variant="ghost"
            size="icon-sm"
            leftIcon={Trash2}
            aria-label={`Hapus ${g.title}`}
            title="Hapus"
            onClick={() => setDeleting(g)}
            className="hover:bg-[#EF4444]/12 hover:text-[#FCA5A5]"
          />
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Katalog"
        title="Manajemen game"
        description="Tambah, ubah, hapus, dan atur status publikasi game di katalog."
        actions={
          <GlassButton variant="primary" leftIcon={Plus} onClick={openCreate}>
            Tambah game
          </GlassButton>
        }
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <Input
          className="flex-1"
          icon={Search}
          type="search"
          aria-label="Cari game"
          placeholder="Cari judul atau developer…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SegmentedControl
            label="Filter status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'Semua', count: counts.all },
              { value: 'Published', label: 'Published', count: counts.Published },
              { value: 'Draft', label: 'Draft', count: counts.Draft },
            ]}
          />
          <Select aria-label="Filter genre" value={genre} onChange={(e) => setGenre(e.target.value)} className="sm:w-[180px]">
            <option value="">Semua genre</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        minWidth={980}
        emptyState={
          <EmptyState compact icon={Gamepad2} title="Tidak ada game" description="Ubah pencarian atau filter, atau tambahkan game baru.">
            <GlassButton variant="primary" size="sm" leftIcon={Plus} onClick={openCreate}>
              Tambah game
            </GlassButton>
          </EmptyState>
        }
      />

      <GameFormModal open={formOpen} game={editing} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Hapus ${deleting?.title ?? 'game'}?`}
        description="Game akan dihapus dari katalog dan keranjang pengguna, beserta seluruh ulasannya. Riwayat transaksi dan Library tetap tersimpan."
        confirmLabel="Hapus game"
      />
    </div>
  )
}
