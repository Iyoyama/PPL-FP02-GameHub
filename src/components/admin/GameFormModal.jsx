import { useMemo, useState } from 'react'
import { ImagePlus, Plus, Trash2 } from 'lucide-react'
import ModalDialog from '../common/ModalDialog'
import GlassButton from '../common/GlassButton'
import Input from '../common/Input'
import Switch from '../common/Switch'
import SegmentedControl from '../common/SegmentedControl'
import { useStore } from '../../context/StoreContext'
import asset from '../../utils/assets'
import { validateGame, hasErrors, isValidUrlOrPath } from '../../utils/validators'
import cn from '../../utils/cn'

const EMPTY_REQ = { os: '', processor: '', memory: '', graphics: '', storage: '' }
const REQ_FIELDS = [
  ['os', 'Sistem operasi', 'Windows 10 64-bit'],
  ['processor', 'Prosesor', 'Intel Core i5-8400'],
  ['memory', 'Memori', '8 GB RAM'],
  ['graphics', 'Grafis', 'NVIDIA GTX 1060'],
  ['storage', 'Penyimpanan', '50 GB SSD'],
]

function toForm(game) {
  if (!game) {
    return {
      title: '',
      developer: '',
      publisher: '',
      tagline: '',
      genres: [],
      description: '',
      price: '',
      releaseDate: new Date().toISOString().slice(0, 10),
      status: 'Draft',
      featured: false,
      cover: '',
      screenshots: [''],
      minimumRequirements: { ...EMPTY_REQ },
      recommendedRequirements: { ...EMPTY_REQ },
    }
  }
  return {
    title: game.title,
    developer: game.developer,
    publisher: game.publisher ?? '',
    tagline: game.tagline ?? '',
    genres: [...game.genres],
    description: game.description,
    price: String(game.price),
    releaseDate: game.releaseDate ?? '',
    status: game.status,
    featured: Boolean(game.featured),
    cover: game.cover,
    screenshots: game.screenshots?.length ? [...game.screenshots] : [''],
    minimumRequirements: { ...EMPTY_REQ, ...game.minimumRequirements },
    recommendedRequirements: { ...EMPTY_REQ, ...game.recommendedRequirements },
  }
}

/** FR-17 add/edit form. */
export default function GameFormModal({ open, onClose, game, onSubmit }) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="xl"
      title={game ? `Edit game · ${game.title}` : 'Tambah game baru'}
      description="Semua kolom bertanda wajib harus diisi. Perubahan langsung tercermin di katalog customer."
    >
      {open && <GameForm key={game?.id ?? 'new'} game={game} onSubmit={onSubmit} onCancel={onClose} />}
    </ModalDialog>
  )
}

function GameForm({ game, onSubmit, onCancel }) {
  const { games, categories } = useStore()
  const [form, setForm] = useState(() => toForm(game))
  const [errors, setErrors] = useState({})

  const assets = useMemo(() => {
    const set = new Set()
    games.forEach((g) => {
      set.add(g.cover)
      g.screenshots?.forEach((s) => set.add(s))
    })
    return [...set].filter(Boolean)
  }, [games])

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }
  const setReq = (group, field, value) => {
    setForm((f) => ({ ...f, [group]: { ...f[group], [field]: value } }))
    if (errors[group]) setErrors((er) => ({ ...er, [group]: undefined }))
  }
  const toggleGenre = (id) => set('genres', form.genres.includes(id) ? form.genres.filter((g) => g !== id) : [...form.genres, id])
  const setShot = (i, value) => set('screenshots', form.screenshots.map((s, idx) => (idx === i ? value : s)))

  const submit = (e) => {
    e.preventDefault()
    const formEl = e.currentTarget
    const next = validateGame(form, games, game?.id ?? null)
    setErrors(next)
    if (hasErrors(next)) {
      requestAnimationFrame(() => formEl.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    onSubmit({
      ...form,
      title: form.title.trim(),
      developer: form.developer.trim(),
      publisher: form.publisher.trim() || form.developer.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      cover: form.cover.trim(),
      screenshots: form.screenshots.map((s) => s.trim()).filter(Boolean),
    })
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-8">
      <Section title="Informasi dasar">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Nama game *" value={form.title} onChange={(e) => set('title', e.target.value)} error={errors.title} data-autofocus />
          <Input label="Developer *" value={form.developer} onChange={(e) => set('developer', e.target.value)} error={errors.developer} />
          <Input label="Publisher" value={form.publisher} onChange={(e) => set('publisher', e.target.value)} hint="Kosongkan untuk memakai nama developer." />
          <Input label="Tagline" value={form.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Kalimat singkat yang menggugah" />
          <Input
            label="Harga (Rp) *"
            type="number"
            inputMode="numeric"
            min={1000}
            step={1000}
            value={form.price}
            onChange={(e) => set('price', e.target.value)}
            error={errors.price}
            placeholder="249000"
          />
          <Input label="Tanggal rilis" type="date" value={form.releaseDate} onChange={(e) => set('releaseDate', e.target.value)} />
        </div>

        <div className="mt-5">
          <p className="mb-2 text-[13px] font-medium text-white/80">Genre *</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const selected = form.genres.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleGenre(c.id)}
                  className={cn(
                    'h-8 rounded-full px-3.5 text-[12.5px] font-medium ring-1 transition ring-inset',
                    selected
                      ? 'bg-[#C85A32]/20 text-[#F7C3AC] ring-[#E58A63]/60'
                      : 'text-white/60 ring-white/12 hover:bg-white/[0.05] hover:text-white',
                  )}
                >
                  {c.name}
                </button>
              )
            })}
          </div>
          {errors.genres && <p className="mt-2 text-[12.5px] text-[#FCA5A5]">{errors.genres}</p>}
        </div>

        <Input
          className="mt-5"
          label="Deskripsi *"
          multiline
          rows={5}
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          error={errors.description}
          hint="Pisahkan paragraf dengan baris kosong. Minimal 30 karakter."
        />
      </Section>

      <Section title="Status publikasi">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <SegmentedControl
              label="Status publikasi"
              value={form.status}
              onChange={(v) => set('status', v)}
              options={[
                { value: 'Published', label: 'Published', dot: 'bg-[#10B981]' },
                { value: 'Draft', label: 'Draft', dot: 'bg-white/45' },
              ]}
            />
            <p className="mt-2 text-[12px] text-white/45">Hanya game Published yang tampil dan dapat dibeli di katalog.</p>
          </div>
          <label className="flex items-center gap-3 text-[13px] text-white/75">
            <Switch checked={form.featured} onChange={(v) => set('featured', v)} label="Tampilkan di hero homepage" />
            Tampilkan di hero homepage
          </label>
        </div>
      </Section>

      <Section title="Media">
        <div className="grid gap-4 md:grid-cols-[1fr_200px] md:items-start">
          <div>
            <Input
              label="URL cover *"
              value={form.cover}
              onChange={(e) => set('cover', e.target.value)}
              error={errors.cover}
              placeholder="https://… atau /images/games/…"
            />
            <p className="mt-3 mb-2 text-[12px] text-white/45">Atau pilih dari aset yang tersedia</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {assets.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => set('cover', src)}
                  aria-label="Gunakan gambar ini sebagai cover"
                  className={cn(
                    'aspect-video w-20 shrink-0 overflow-hidden rounded-lg transition',
                    form.cover === src ? 'ring-2 ring-[#E58A63]' : 'opacity-60 ring-1 ring-white/10 hover:opacity-100',
                  )}
                >
                  <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <Preview src={form.cover} label="Pratinjau cover" />
        </div>

        <div className="mt-6">
          <p className="mb-2 text-[13px] font-medium text-white/80">Screenshot</p>
          <div className="flex flex-col gap-2.5">
            {form.screenshots.map((s, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="aspect-video w-16 shrink-0 overflow-hidden rounded-lg bg-white/[0.04] ring-1 ring-white/10">
                  {isValidUrlOrPath(s) && <img src={asset(s)} alt="" className="h-full w-full object-cover" />}
                </div>
                <Input
                  className="flex-1"
                  aria-label={`URL screenshot ${i + 1}`}
                  value={s}
                  onChange={(e) => setShot(i, e.target.value)}
                  placeholder={`URL screenshot ${i + 1}`}
                />
                <GlassButton
                  variant="ghost"
                  size="icon"
                  leftIcon={Trash2}
                  aria-label={`Hapus screenshot ${i + 1}`}
                  onClick={() => set('screenshots', form.screenshots.length > 1 ? form.screenshots.filter((_, idx) => idx !== i) : [''])}
                />
              </div>
            ))}
          </div>
          {errors.screenshots && <p className="mt-2 text-[12.5px] text-[#FCA5A5]">{errors.screenshots}</p>}
          {form.screenshots.length < 6 && (
            <GlassButton variant="subtle" size="sm" leftIcon={Plus} className="mt-3" onClick={() => set('screenshots', [...form.screenshots, ''])}>
              Tambah screenshot
            </GlassButton>
          )}
        </div>
      </Section>

      <Section title="System requirements">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            ['minimumRequirements', 'Minimum'],
            ['recommendedRequirements', 'Recommended'],
          ].map(([group, label]) => (
            <div key={group} className="rounded-2xl bg-white/[0.025] p-4 ring-1 ring-white/[0.07] ring-inset">
              <p className="mb-3 text-[13px] font-semibold text-white">{label} *</p>
              <div className="flex flex-col gap-3">
                {REQ_FIELDS.map(([field, fieldLabel, placeholder]) => (
                  <Input
                    key={field}
                    label={fieldLabel}
                    value={form[group][field]}
                    onChange={(e) => setReq(group, field, e.target.value)}
                    placeholder={placeholder}
                    aria-invalid={Boolean(errors[group]) && !form[group][field].trim()}
                    inputClassName="h-10 text-[13px]"
                  />
                ))}
              </div>
              {errors[group] && <p className="mt-3 text-[12.5px] text-[#FCA5A5]">{errors[group]}</p>}
            </div>
          ))}
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-col-reverse gap-2.5 border-t border-white/[0.07] bg-[#0D1119]/95 px-5 py-4 backdrop-blur-xl sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
        {hasErrors(Object.fromEntries(Object.entries(errors).filter(([, v]) => v))) && (
          <p className="mr-auto self-center text-[12.5px] text-[#FCA5A5]">Periksa kembali kolom yang ditandai.</p>
        )}
        <GlassButton variant="ghost" onClick={onCancel}>
          Batal
        </GlassButton>
        <GlassButton type="submit" variant="primary">
          {game ? 'Simpan perubahan' : 'Tambah game'}
        </GlassButton>
      </div>
    </form>
  )
}

function Section({ title, children }) {
  return (
    <section>
      <h3 className="mb-4 text-[11px] font-semibold tracking-[0.16em] text-[#E58A63] uppercase">{title}</h3>
      {children}
    </section>
  )
}

function Preview({ src, label }) {
  const valid = isValidUrlOrPath(src)
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-white/80">{label}</p>
      <div className="grid aspect-video place-items-center overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/10">
        {valid ? <img src={asset(src)} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="size-6 text-white/25" />}
      </div>
    </div>
  )
}
