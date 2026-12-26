import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BadgeCheck, EyeOff, Lock, MessageSquareText, Pencil, ShieldAlert, ShoppingBag, Trash2 } from 'lucide-react'
import GlassPanel from '../common/GlassPanel'
import GlassButton from '../common/GlassButton'
import RatingStars from '../common/RatingStars'
import Avatar from '../common/Avatar'
import Input from '../common/Input'
import Select from '../common/Select'
import ConfirmDialog from '../common/ConfirmDialog'
import EmptyState from '../common/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import { validateReview, hasErrors } from '../../utils/validators'
import { formatDate, formatRating } from '../../utils/formatCurrency'

export default function ReviewSection({ game, onBuy }) {
  const { currentUser, isCustomer, isAdmin, getUser } = useAuth()
  const { getVisibleReviews, getUserReview, getRating, isOwned, addReview, updateReview, deleteReview } = useStore()
  const { toast } = useToast()
  const location = useLocation()

  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [sort, setSort] = useState('newest')

  const rating = getRating(game.id)
  const owned = isOwned(game.id)
  const myReview = currentUser ? getUserReview(game.id, currentUser.id) : null
  const visible = getVisibleReviews(game.id)

  const others = useMemo(() => {
    const list = visible.filter((r) => r.userId !== currentUser?.id)
    if (sort === 'highest') return [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'lowest') return [...list].sort((a, b) => a.rating - b.rating)
    return list
  }, [visible, currentUser, sort])

  const handleCreate = (values) => {
    const res = addReview(game.id, values)
    if (!res.ok) {
      toast({ type: 'error', title: 'Ulasan gagal dikirim', description: res.error })
      return false
    }
    toast({ type: 'success', title: 'Ulasan terkirim', description: 'Terima kasih sudah berbagi pengalamanmu.' })
    return true
  }

  const handleUpdate = (values) => {
    const res = updateReview(myReview.id, values)
    if (!res.ok) {
      toast({ type: 'error', title: 'Gagal menyimpan', description: res.error })
      return false
    }
    setEditing(false)
    toast({ type: 'success', title: 'Ulasan diperbarui' })
    return true
  }

  const handleDelete = () => {
    deleteReview(myReview.id)
    setConfirmDelete(false)
    setEditing(false)
    toast({ type: 'info', title: 'Ulasan dihapus', description: 'Kamu bisa menulis ulasan baru kapan saja.' })
  }

  let composer
  if (!currentUser) {
    composer = (
      <Notice
        icon={Lock}
        title="Masuk untuk menulis ulasan"
        description="Hanya pemilik game yang sudah masuk ke akunnya yang dapat memberikan rating dan ulasan."
        action={
          <GlassButton to="/login" state={{ from: location.pathname + '#ulasan' }} variant="glass" size="sm">
            Login
          </GlassButton>
        }
      />
    )
  } else if (isAdmin) {
    composer = (
      <Notice
        icon={ShieldAlert}
        title="Mode administrator"
        description="Administrator tidak dapat memberikan ulasan. Kelola ulasan pengguna melalui halaman Moderasi Review."
        action={
          <GlassButton to="/admin/reviews" variant="glass" size="sm">
            Moderasi Review
          </GlassButton>
        }
      />
    )
  } else if (isCustomer && !owned && !myReview) {
    // BR-07 / TC-14: non-owners are denied
    composer = (
      <Notice
        icon={Lock}
        tone="warning"
        title="Kepemilikan game diperlukan"
        description={`Kamu harus memiliki ${game.title} di Game Library untuk memberi rating dan ulasan. Ulasan hanya dapat ditulis oleh pembeli terverifikasi.`}
        action={
          onBuy && (
            <GlassButton variant="glass" size="sm" leftIcon={ShoppingBag} onClick={onBuy}>
              Beli game ini
            </GlassButton>
          )
        }
      />
    )
  } else if (myReview && !editing) {
    composer = (
      <GlassPanel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#E58A63] uppercase">Ulasan kamu</p>
          <div className="flex gap-2">
            <GlassButton variant="subtle" size="xs" leftIcon={Pencil} onClick={() => setEditing(true)}>
              Edit
            </GlassButton>
            <GlassButton variant="danger" size="xs" leftIcon={Trash2} onClick={() => setConfirmDelete(true)}>
              Hapus
            </GlassButton>
          </div>
        </div>
        {myReview.hidden && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#F59E0B]/10 px-3 py-2.5 text-[12.5px] text-[#FCD34D] ring-1 ring-inset ring-[#F59E0B]/25">
            <EyeOff className="mt-px size-4 shrink-0" />
            Ulasan ini disembunyikan oleh moderator dan tidak terlihat oleh pengguna lain.
          </p>
        )}
        <ReviewItem review={myReview} user={currentUser} bare />
      </GlassPanel>
    )
  } else if (owned || myReview) {
    composer = (
      <ReviewForm
        key={editing ? `edit-${myReview?.id}` : 'new'}
        initial={editing ? myReview : null}
        onSubmit={editing ? handleUpdate : handleCreate}
        onCancel={editing ? () => setEditing(false) : null}
      />
    )
  }

  return (
    <section id="ulasan" className="scroll-mt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold tracking-[-0.02em] text-white">Rating & Ulasan</h2>
          <p className="mt-1 text-[13.5px] text-white/50">Ulasan jujur dari pemilik game terverifikasi.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <GlassPanel className="h-fit p-6">
          <div className="flex items-end gap-2">
            <span className="text-[52px] leading-none font-bold tracking-[-0.04em] text-white">
              {rating.count ? formatRating(rating.average) : '–'}
            </span>
            <span className="pb-1.5 text-[14px] text-white/40">/ 5</span>
          </div>
          <RatingStars value={rating.average} size={18} className="mt-3" />
          <p className="mt-2 text-[12.5px] text-white/45">
            {rating.count ? `Berdasarkan ${rating.count} ulasan` : 'Belum ada ulasan'}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const n = rating.distribution[star - 1]
              const pct = rating.count ? (n / rating.count) * 100 : 0
              return (
                <div key={star} className="flex items-center gap-2.5 text-[12px]">
                  <span className="w-3 text-white/55 tabular-nums">{star}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-linear-to-r from-[#F59E0B] to-[#E58A63]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-4 text-right text-white/40 tabular-nums">{n}</span>
                </div>
              )
            })}
          </div>
        </GlassPanel>

        <div className="flex min-w-0 flex-col gap-5">
          {composer}

          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-white/55">
              {others.length} ulasan {currentUser && myReview ? 'lainnya' : ''}
            </p>
            {others.length > 1 && (
              <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan ulasan" selectClassName="h-9 text-[13px]">
                <option value="newest">Terbaru</option>
                <option value="highest">Rating tertinggi</option>
                <option value="lowest">Rating terendah</option>
              </Select>
            )}
          </div>

          {others.length === 0 ? (
            <GlassPanel className="px-6">
              <EmptyState
                compact
                icon={MessageSquareText}
                title="Belum ada ulasan lain"
                description="Jadilah salah satu pemain pertama yang membagikan pengalaman tentang game ini."
              />
            </GlassPanel>
          ) : (
            <ul className="flex flex-col gap-3">
              {others.map((r) => (
                <li key={r.id}>
                  <ReviewItem review={r} user={getUser(r.userId)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Hapus ulasan kamu?"
        description="Rating dan komentar untuk game ini akan dihapus permanen. Kamu dapat menulis ulasan baru setelahnya."
        confirmLabel="Hapus ulasan"
      />
    </section>
  )
}

function Notice({ icon: Icon, title, description, action, tone }) {
  return (
    <GlassPanel className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
      <span
        className={
          tone === 'warning'
            ? 'grid size-11 shrink-0 place-items-center rounded-2xl bg-[#F59E0B]/12 text-[#FCD34D] ring-1 ring-inset ring-[#F59E0B]/25'
            : 'grid size-11 shrink-0 place-items-center rounded-2xl bg-white/[0.05] text-white/70 ring-1 ring-inset ring-white/10'
        }
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] font-semibold text-white">{title}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-white/55">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </GlassPanel>
  )
}

function ReviewForm({ initial, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const next = validateReview({ rating, comment })
    setErrors(next)
    if (hasErrors(next)) return
    const ok = onSubmit({ rating, comment })
    if (ok && !initial) {
      setRating(0)
      setComment('')
    }
  }

  return (
    <GlassPanel as="form" onSubmit={submit} noValidate className="p-5 sm:p-6">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#E58A63] uppercase">
        {initial ? 'Edit ulasan kamu' : 'Tulis ulasan'}
      </p>
      <p className="mt-1.5 text-[14.5px] font-semibold text-white">Bagaimana pengalamanmu memainkan game ini?</p>

      <div className="mt-4">
        <RatingStars
          interactive
          value={rating}
          size={28}
          invalid={Boolean(errors.rating)}
          onChange={(v) => {
            setRating(v)
            if (errors.rating) setErrors((er) => ({ ...er, rating: undefined }))
          }}
        />
        {errors.rating && (
          <p role="alert" className="mt-2 text-[12.5px] text-[#FCA5A5]">
            {errors.rating}
          </p>
        )}
      </div>

      <Input
        className="mt-4"
        label="Komentar"
        multiline
        rows={4}
        maxLength={600}
        placeholder="Ceritakan apa yang kamu suka atau tidak suka…"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={errors.comment}
        hint={`${comment.trim().length}/600 karakter · minimal 10`}
      />

      <div className="mt-5 flex flex-wrap justify-end gap-2.5">
        {onCancel && (
          <GlassButton variant="ghost" onClick={onCancel}>
            Batal
          </GlassButton>
        )}
        <GlassButton type="submit" variant="primary">
          {initial ? 'Simpan perubahan' : 'Kirim ulasan'}
        </GlassButton>
      </div>
    </GlassPanel>
  )
}

function ReviewItem({ review, user, bare = false }) {
  const edited = review.updatedAt && review.updatedAt !== review.createdAt
  const body = (
    <div className={bare ? 'mt-4' : ''}>
      <div className="flex items-start gap-3">
        <Avatar value={user?.avatar} name={user?.username ?? 'Pengguna'} size={38} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[14px] font-semibold text-white">{user?.username ?? 'Pengguna GameHub'}</span>
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#6EE7B7]">
              <BadgeCheck className="size-3.5" /> Pemilik terverifikasi
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-white/40">
            <RatingStars value={review.rating} size={13} />
            <span>{formatDate(review.createdAt)}</span>
            {edited && <span className="text-white/30">· diedit</span>}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[14px] leading-relaxed whitespace-pre-line text-white/75">{review.comment}</p>
    </div>
  )
  if (bare) return body
  return <GlassPanel className="p-5">{body}</GlassPanel>
}
