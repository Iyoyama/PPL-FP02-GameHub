import { useState } from 'react'
import { Pencil, Plus, Search, Tags, Trash2 } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import GlassButton from '../../components/common/GlassButton'
import Input from '../../components/common/Input'
import ModalDialog from '../../components/common/ModalDialog'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import DataTable from '../../components/admin/DataTable'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import getGenreIcon from '../../utils/genreIcons'
import { validateCategory, hasErrors } from '../../utils/validators'

export default function CategoryManagementPage() {
  const { categories, games, addCategory, updateCategory, deleteCategory } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const countFor = (id) => games.filter((g) => g.genres.includes(id)).length
  const q = query.trim().toLowerCase()
  const filtered = categories.filter((c) => !q || c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q))

  const open = (category = null) => {
    setEditing(category)
    setFormOpen(true)
  }

  const handleSubmit = (data) => {
    if (editing) {
      updateCategory(editing.id, data)
      toast({ type: 'success', title: 'Kategori diperbarui', description: `${data.name} tersimpan dan langsung tampil di filter katalog.` })
    } else {
      addCategory(data)
      toast({ type: 'success', title: 'Kategori ditambahkan', description: `${data.name} kini tersedia di filter katalog.` })
    }
    setFormOpen(false)
  }

  const confirmDelete = () => {
    deleteCategory(deleting.id)
    toast({ type: 'info', title: 'Kategori dihapus', description: `${deleting.name} telah dihapus dari tampilan.` })
    setDeleting(null)
  }

  const columns = [
    {
      key: 'name',
      header: 'Kategori',
      render: (c) => {
        const Icon = getGenreIcon(c)
        return (
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-white/65 ring-1 ring-white/10 ring-inset">
              <Icon className="size-4" />
            </span>
            <span className="font-semibold text-white">{c.name}</span>
          </div>
        )
      },
    },
    { key: 'description', header: 'Deskripsi', className: 'max-w-[420px]', render: (c) => <span className="line-clamp-2 text-white/60">{c.description || '—'}</span> },
    { key: 'count', header: 'Jumlah game', render: (c) => <span className="tabular-nums">{countFor(c.id)} game</span> },
    {
      key: 'actions',
      header: 'Aksi',
      align: 'right',
      render: (c) => (
        <div className="flex justify-end gap-1">
          <GlassButton variant="ghost" size="icon-sm" leftIcon={Pencil} aria-label={`Edit ${c.name}`} title="Edit" onClick={() => open(c)} />
          <GlassButton
            variant="ghost"
            size="icon-sm"
            leftIcon={Trash2}
            aria-label={`Hapus ${c.name}`}
            title="Hapus"
            onClick={() => setDeleting(c)}
            className="hover:bg-[#EF4444]/12 hover:text-[#FCA5A5]"
          />
        </div>
      ),
    },
  ]

  const deletingCount = deleting ? countFor(deleting.id) : 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Katalog"
        title="Manajemen kategori"
        description="Genre yang dikelola di sini langsung digunakan pada filter katalog customer."
        actions={
          <GlassButton variant="primary" leftIcon={Plus} onClick={() => open()}>
            Tambah kategori
          </GlassButton>
        }
      />

      <Input icon={Search} type="search" aria-label="Cari kategori" placeholder="Cari kategori…" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-[420px]" />

      <DataTable
        columns={columns}
        data={filtered}
        minWidth={720}
        pageSize={10}
        emptyState={<EmptyState compact icon={Tags} title="Tidak ada kategori" description="Tambahkan kategori baru untuk mengelompokkan game." />}
      />

      <ModalDialog open={formOpen} onClose={() => setFormOpen(false)} size="sm" title={editing ? 'Edit kategori' : 'Tambah kategori'}>
        {formOpen && <CategoryForm key={editing?.id ?? 'new'} category={editing} categories={categories} onSubmit={handleSubmit} onCancel={() => setFormOpen(false)} />}
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={`Hapus kategori ${deleting?.name ?? ''}?`}
        description={
          deletingCount
            ? `${deletingCount} game menggunakan kategori ini. Kategori akan dilepas dari game tersebut dan hilang dari filter katalog.`
            : 'Kategori akan dihapus dari daftar dan filter katalog.'
        }
        confirmLabel="Hapus kategori"
      />
    </div>
  )
}

function CategoryForm({ category, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: category?.name ?? '', description: category?.description ?? '' })
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = validateCategory(form, categories, category?.id ?? null)
    setErrors(next)
    if (hasErrors(next)) return
    onSubmit(form)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Input
        data-autofocus
        label="Nama kategori *"
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        error={errors.name}
        placeholder="mis. Fighting"
      />
      <Input
        label="Deskripsi"
        multiline
        rows={3}
        value={form.description}
        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        error={errors.description}
        hint={`${form.description.length}/140 karakter`}
      />
      <div className="mt-2 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <GlassButton variant="ghost" onClick={onCancel}>
          Batal
        </GlassButton>
        <GlassButton type="submit" variant="primary">
          {category ? 'Simpan' : 'Tambah kategori'}
        </GlassButton>
      </div>
    </form>
  )
}
