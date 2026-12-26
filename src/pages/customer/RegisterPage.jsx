import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import Input from '../../components/common/Input'
import AuthShowcase from '../../components/layout/AuthShowcase'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import { validateRegister, hasErrors } from '../../utils/validators'
import { CONTAINER } from '../../utils/layout'
import cn from '../../utils/cn'

function passwordStrength(pw) {
  let score = 0
  if (pw.length >= 6) score += 1
  if (pw.length >= 10) score += 1
  if (/\d/.test(pw) && /[a-zA-Z]/.test(pw)) score += 1
  if (/[^a-zA-Z0-9]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) score += 1
  return score
}

const STRENGTH = [
  { label: 'Terlalu pendek', color: 'bg-white/20' },
  { label: 'Lemah', color: 'bg-[#EF4444]' },
  { label: 'Cukup', color: 'bg-[#F59E0B]' },
  { label: 'Kuat', color: 'bg-[#10B981]' },
  { label: 'Sangat kuat', color: 'bg-[#10B981]' },
]

export default function RegisterPage() {
  const { users, register } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const next = validateRegister(form, users)
    setErrors(next)
    if (hasErrors(next)) return
    setLoading(true)
    setTimeout(() => {
      const res = register(form)
      setLoading(false)
      if (!res.ok) {
        setErrors({ email: res.error })
        return
      }
      toast({ type: 'success', title: 'Akun berhasil dibuat', description: `Selamat bergabung, ${res.user.username}!` })
      const from = location.state?.from
      navigate(from && !from.startsWith('/admin') ? from : '/', { replace: true })
    }, 450)
  }

  const strength = form.password ? passwordStrength(form.password) : -1

  const toggle = (
    <button
      type="button"
      onClick={() => setShowPassword((s) => !s)}
      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
      className="grid size-9 place-items-center rounded-full text-white/45 hover:bg-white/[0.06] hover:text-white"
    >
      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  )

  return (
    <div className={`${CONTAINER} py-10 sm:py-14`}>
      <div className="grid items-stretch gap-8 lg:grid-cols-[1.05fr_1fr]">
        <AuthShowcase
          gameId="re-veronica"
          eyebrow="Bergabung dengan GameHub"
          title="Mulai koleksi game pertamamu."
          description="Buat akun gratis untuk membeli game, menyimpannya di Library, dan berbagi ulasan dengan komunitas."
        />

        <div className="flex items-center justify-center">
          <GlassPanel className="w-full max-w-[460px] rounded-[28px] p-6 sm:p-9">
            <h1 className="text-[28px] font-bold tracking-[-0.03em] text-white">Register</h1>
            <p className="mt-1.5 text-[14px] text-white/55">Semua kolom wajib diisi.</p>

            <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                label="Username"
                icon={UserRound}
                autoComplete="username"
                placeholder="mis. raka.gamer"
                value={form.username}
                onChange={set('username')}
                error={errors.username}
                hint="3–20 karakter: huruf, angka, titik, atau garis bawah."
              />
              <Input
                label="Email"
                icon={Mail}
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
              />
              <div>
                <Input
                  label="Password"
                  icon={Lock}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={set('password')}
                  error={errors.password}
                  rightSlot={toggle}
                />
                {strength >= 0 && !errors.password && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex flex-1 gap-1">
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors', i <= strength ? STRENGTH[strength].color : 'bg-white/10')} />
                      ))}
                    </div>
                    <span className="text-[11.5px] font-medium text-white/50">{STRENGTH[strength].label}</span>
                  </div>
                )}
              </div>
              <Input
                label="Confirm password"
                icon={Lock}
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Ulangi password"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                error={errors.confirmPassword}
              />
              <GlassButton type="submit" variant="primary" size="lg" fullWidth loading={loading} className="mt-2">
                Buat akun
              </GlassButton>
            </form>

            <p className="mt-7 text-center text-[13.5px] text-white/55">
              Sudah punya akun?{' '}
              <Link to="/login" state={location.state} className="font-semibold text-[#F2A07D] hover:text-[#FFC1A6]">
                Login
              </Link>
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
