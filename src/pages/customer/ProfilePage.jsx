import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Check, Gamepad2, Link2, LogOut, Mail, MessageSquareText, Receipt, RotateCcw, ShieldCheck } from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import Avatar from '../../components/common/Avatar'
import Input from '../../components/common/Input'
import StatusBadge from '../../components/common/StatusBadge'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import PageHeader from '../../components/common/PageHeader'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import { useResetDemoData } from '../../hooks/useLocalStorage'
import { AVATAR_PRESETS, getPreset } from '../../utils/avatars'
import { validateUsername, isValidUrlOrPath } from '../../utils/validators'
import { formatLongDate } from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'
import cn from '../../utils/cn'

export default function ProfilePage() {
  const { currentUser, users, updateProfile, logout, isCustomer } = useAuth()
  const { library, userTransactions, reviews } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const resetDemoData = useResetDemoData()

  const [username, setUsername] = useState(currentUser.username)
  const [avatar, setAvatar] = useState(currentUser.avatar)
  const [customUrl, setCustomUrl] = useState(getPreset(currentUser.avatar) ? '' : currentUser.avatar || '')
  const [errors, setErrors] = useState({})
  const [confirmReset, setConfirmReset] = useState(false)

  const dirty = username.trim() !== currentUser.username || avatar !== currentUser.avatar
  const myReviews = reviews.filter((r) => r.userId === currentUser.id).length

  const onSave = (e) => {
    e.preventDefault()
    const next = {}
    const usernameError = validateUsername(username, users, currentUser.id)
    if (usernameError) next.username = usernameError
    if (!getPreset(avatar) && avatar && !isValidUrlOrPath(avatar)) next.avatar = 'URL foto profil tidak valid.'
    setErrors(next)
    if (Object.keys(next).length) return
    updateProfile({ username, avatar })
    toast({ type: 'success', title: 'Profil diperbarui', description: 'Perubahan profil berhasil disimpan.' })
  }

  const applyCustomUrl = () => {
    if (!isValidUrlOrPath(customUrl)) {
      setErrors((er) => ({ ...er, avatar: 'Masukkan URL gambar yang valid (http/https).' }))
      return
    }
    setErrors((er) => ({ ...er, avatar: undefined }))
    setAvatar(customUrl.trim())
  }

  const stats = isCustomer
    ? [
        { icon: Gamepad2, label: 'Game dimiliki', value: library.length },
        { icon: Receipt, label: 'Transaksi', value: userTransactions.length },
        { icon: MessageSquareText, label: 'Ulasan', value: myReviews },
      ]
    : []

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <PageHeader eyebrow="Akun" title="Profil saya" description="Kelola identitas yang terlihat di ulasan dan aktivitasmu." />

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <GlassPanel className="overflow-hidden">
            <div aria-hidden className="h-24 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(200,90,50,0.55),transparent_60%),radial-gradient(120%_140%_at_100%_0%,rgba(59,130,246,0.35),transparent_60%)]" />
            <div className="-mt-11 px-6 pb-6">
              <Avatar value={avatar} name={username || currentUser.username} size={88} className="ring-4 ring-[#0E121B]" />
              <p className="mt-4 text-[20px] font-bold tracking-[-0.02em] text-white">{currentUser.username}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-white/50">
                <Mail className="size-3.5" /> {currentUser.email}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge status={currentUser.role} />
                <StatusBadge status={currentUser.status} />
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-white/45">
                <CalendarDays className="size-3.5" /> Bergabung {formatLongDate(currentUser.joinedAt)}
              </p>
              {stats.length > 0 && (
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {stats.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-2xl bg-white/[0.035] p-3 text-center ring-1 ring-white/[0.07] ring-inset">
                      <Icon className="mx-auto size-4 text-white/40" />
                      <p className="mt-1.5 text-[18px] font-bold text-white tabular-nums">{value}</p>
                      <p className="text-[11px] text-white/45">{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassPanel>

          <GlassPanel className="p-6">
            <h2 className="text-[15px] font-semibold text-white">Data demo & sesi</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
              Semua data tersimpan di browser (localStorage). Reset untuk memulihkan data contoh awal.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <GlassButton variant="subtle" leftIcon={RotateCcw} onClick={() => setConfirmReset(true)} fullWidth>
                Reset Demo Data
              </GlassButton>
              <GlassButton
                variant="danger"
                leftIcon={LogOut}
                fullWidth
                onClick={() => {
                  logout()
                  toast({ type: 'info', title: 'Kamu telah keluar' })
                  navigate('/')
                }}
              >
                Logout
              </GlassButton>
            </div>
          </GlassPanel>
        </div>

        <GlassPanel as="form" noValidate onSubmit={onSave} className="p-6 sm:p-8">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-white">Edit profil</h2>
          <p className="mt-1 text-[13.5px] text-white/50">Perubahan disimpan secara simulasi pada perangkat ini.</p>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <Input
              label="Username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                if (errors.username) setErrors((er) => ({ ...er, username: undefined }))
              }}
              error={errors.username}
              hint="3–20 karakter: huruf, angka, titik, atau garis bawah."
            />
            <Input label="Email" value={currentUser.email} disabled hint="Email tidak dapat diubah pada prototype ini." />
          </div>

          <div className="mt-8">
            <p className="text-[13px] font-medium text-white/80">Foto profil</p>
            <p className="mt-1 text-[12.5px] text-white/45">Pilih preset atau gunakan URL gambar sendiri.</p>
            <div className="mt-4 flex flex-wrap gap-3" role="radiogroup" aria-label="Preset avatar">
              {AVATAR_PRESETS.map((p) => {
                const value = `preset:${p.id}`
                const selected = avatar === value
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={p.label}
                    title={p.label}
                    onClick={() => setAvatar(value)}
                    className={cn(
                      'relative rounded-full p-1 transition',
                      selected ? 'ring-2 ring-[#E58A63]' : 'ring-1 ring-white/10 hover:ring-white/30',
                    )}
                  >
                    <Avatar value={value} name={username || currentUser.username} size={48} />
                    {selected && (
                      <span className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-[#C85A32] ring-2 ring-[#0E121B]">
                        <Check className="size-3 text-white" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-start">
              <Input
                className="flex-1"
                icon={Link2}
                aria-label="URL foto profil"
                placeholder="https://contoh.com/foto.jpg"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                error={errors.avatar}
              />
              <GlassButton variant="glass" onClick={applyCustomUrl} className="h-11" disabled={!customUrl.trim()}>
                Gunakan URL
              </GlassButton>
            </div>
          </div>

          <div className="mt-10 flex flex-col-reverse gap-2.5 border-t border-white/[0.07] pt-6 sm:flex-row sm:justify-end">
            <GlassButton
              variant="ghost"
              disabled={!dirty}
              onClick={() => {
                setUsername(currentUser.username)
                setAvatar(currentUser.avatar)
                setErrors({})
              }}
            >
              Batalkan perubahan
            </GlassButton>
            <GlassButton type="submit" variant="primary" disabled={!dirty} leftIcon={ShieldCheck}>
              Simpan profil
            </GlassButton>
          </div>
        </GlassPanel>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        tone="neutral"
        title="Reset data demo?"
        description="Semua akun baru, keranjang, transaksi, ulasan, dan perubahan admin akan dihapus. Data contoh awal dipulihkan dan kamu akan keluar."
        confirmLabel="Reset sekarang"
      />
    </div>
  )
}
