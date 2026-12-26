import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CircleAlert, Eye, EyeOff, Gamepad2, Lock, Mail, ShieldCheck } from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import Input from '../../components/common/Input'
import AuthShowcase from '../../components/layout/AuthShowcase'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import { DEMO_ACCOUNTS } from '../../data/users'
import { validateLogin, hasErrors } from '../../utils/validators'
import { CONTAINER } from '../../utils/layout'

export default function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from

  const [form, setForm] = useState({ identifier: '', password: '' })
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(null)

  const finish = (user) => {
    const admin = user.role === 'Administrator'
    toast({
      type: 'success',
      title: `Selamat datang, ${user.username}!`,
      description: admin ? 'Kamu masuk sebagai Administrator.' : 'Selamat menjelajah GameHub.',
    })
    if (admin) navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })
    else navigate(from && !from.startsWith('/admin') ? from : '/', { replace: true })
  }

  const attempt = (identifier, password, source) => {
    setAuthError('')
    setLoading(source)
    // Simulated network latency for a believable sign-in.
    setTimeout(() => {
      const res = login(identifier, password)
      setLoading(null)
      if (!res.ok) {
        setAuthError(res.error)
        return
      }
      finish(res.user)
    }, 450)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const next = validateLogin(form)
    setErrors(next)
    if (hasErrors(next)) {
      setAuthError('')
      return
    }
    attempt(form.identifier, form.password, 'form')
  }

  const demo = (type) => {
    const account = DEMO_ACCOUNTS[type]
    setForm(account)
    setErrors({})
    attempt(account.identifier, account.password, type)
  }

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  return (
    <div className={`${CONTAINER} py-10 sm:py-14`}>
      <div className="grid items-stretch gap-8 lg:grid-cols-[1.05fr_1fr]">
        <AuthShowcase
          gameId="fc-25"
          eyebrow="Selamat datang kembali"
          title="Petualanganmu tersimpan di sini."
          description="Masuk untuk melanjutkan belanja, membuka Game Library, dan menulis ulasan untuk game yang kamu miliki."
        />

        <div className="flex items-center justify-center">
          <GlassPanel className="w-full max-w-[460px] rounded-[28px] p-6 sm:p-9">
            <h1 className="text-[28px] font-bold tracking-[-0.03em] text-white">Login</h1>
            <p className="mt-1.5 text-[14px] text-white/55">Masuk dengan email atau username akun GameHub kamu.</p>

            {authError && (
              <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#EF4444]/10 px-4 py-3 text-[13px] text-[#FCA5A5] ring-1 ring-[#EF4444]/30 ring-inset">
                <CircleAlert className="mt-px size-4 shrink-0" />
                {authError}
              </div>
            )}

            <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
              <Input
                label="Email atau username"
                icon={Mail}
                autoComplete="username"
                placeholder="nama@email.com atau username"
                value={form.identifier}
                onChange={set('identifier')}
                error={errors.identifier}
              />
              <Input
                label="Password"
                icon={Lock}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan password"
                value={form.password}
                onChange={set('password')}
                error={errors.password}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="grid size-9 place-items-center rounded-full text-white/45 hover:bg-white/[0.06] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
              />
              <GlassButton type="submit" variant="primary" size="lg" fullWidth loading={loading === 'form'} disabled={Boolean(loading)} className="mt-2">
                Login
              </GlassButton>
            </form>

            <div className="my-6 flex items-center gap-3 text-[12px] text-white/35">
              <span className="h-px flex-1 bg-white/10" />
              atau coba akun demo
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <DemoButton
                icon={Gamepad2}
                title="Customer Demo"
                subtitle="customer01"
                loading={loading === 'customer'}
                disabled={Boolean(loading)}
                onClick={() => demo('customer')}
              />
              <DemoButton
                icon={ShieldCheck}
                title="Admin Demo"
                subtitle="admin"
                loading={loading === 'admin'}
                disabled={Boolean(loading)}
                onClick={() => demo('admin')}
              />
            </div>

            <p className="mt-7 text-center text-[13.5px] text-white/55">
              Belum punya akun?{' '}
              <Link to="/register" state={location.state} className="font-semibold text-[#F2A07D] hover:text-[#FFC1A6]">
                Register
              </Link>
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}

function DemoButton({ icon: Icon, title, subtitle, onClick, loading, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 text-left ring-1 ring-white/10 transition ring-inset hover:bg-white/[0.07] hover:ring-white/20 disabled:opacity-60"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#C85A32]/15 text-[#F2A07D] ring-1 ring-[#C85A32]/30 ring-inset">
        <Icon className={loading ? 'size-[18px] animate-pulse' : 'size-[18px]'} />
      </span>
      <span className="min-w-0">
        <span className="block text-[13.5px] font-semibold text-white">{loading ? 'Masuk…' : title}</span>
        <span className="block truncate text-[12px] text-white/45">1 klik · {subtitle}</span>
      </span>
    </button>
  )
}
