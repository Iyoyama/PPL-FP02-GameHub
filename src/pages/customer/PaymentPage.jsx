import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  Copy,
  FlaskConical,
  Landmark,
  Library,
  ReceiptText,
  RotateCcw,
  ShoppingBag,
  Wallet,
  SearchX,
} from 'lucide-react'
import GlassPanel from '../../components/common/GlassPanel'
import GlassButton from '../../components/common/GlassButton'
import PageHeader from '../../components/common/PageHeader'
import Steps from '../../components/common/Steps'
import StatusBadge from '../../components/common/StatusBadge'
import LoadingState from '../../components/common/LoadingState'
import EmptyState from '../../components/common/EmptyState'
import QrPattern from '../../components/common/QrPattern'
import { useStore } from '../../context/StoreContext'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import { PAYMENT_METHODS } from '../../data/transactions'
import formatCurrency, { formatDateTime } from '../../utils/formatCurrency'
import { CONTAINER } from '../../utils/layout'
import cn from '../../utils/cn'

const METHOD_ICONS = { 'Virtual Account': Landmark, 'E-Wallet': Wallet, 'Bank Transfer': Building2 }
const VA_PREFIX = { BCA: '3901', Mandiri: '8908', BNI: '9881', BRI: '2626' }
const BANK_ACCOUNTS = { BCA: '829 301 7744', Mandiri: '133 00 1987 6543', BRI: '0341 01 002233 305' }

function digits(seed, length) {
  let h = 7
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 1_000_000_007
  let out = ''
  while (out.length < length) {
    h = (h * 48271) % 2147483647
    out += String(h % 10)
  }
  return out
}

function useCountdown(target, active) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  const ms = Math.max(0, target - now)
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export default function PaymentPage() {
  const [params] = useSearchParams()
  const resumeId = params.get('trx')
  const navigate = useNavigate()
  const { toast } = useToast()
  const { currentUser } = useAuth()
  const { cartItems, cartTotal, getTransaction, createTransaction, updatePendingPayment, resolveTransaction, isOwned } = useStore()

  const initial = resumeId ? getTransaction(resumeId) : null
  const resumable =
    Boolean(initial) &&
    initial.userId === currentUser.id &&
    initial.status === 'Pending' &&
    !initial.items.some((i) => isOwned(i.gameId))

  const [stage, setStage] = useState('select') // select | pending | processing | success | failed
  const [method, setMethod] = useState(initial?.paymentMethod ?? PAYMENT_METHODS[0].id)
  const [channel, setChannel] = useState(initial?.paymentChannel ?? PAYMENT_METHODS[0].channels[0])
  const [txnId, setTxnId] = useState(resumable ? initial.id : null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const txn = txnId ? getTransaction(txnId) : null
  const countdown = useCountdown(txn ? new Date(txn.createdAt).getTime() + 86_400_000 : 0, stage === 'pending')

  if (resumeId && !resumable && stage === 'select') {
    return (
      <div className={`${CONTAINER} py-14`}>
        <EmptyState
          icon={SearchX}
          title="Transaksi tidak dapat dilanjutkan"
          description="Transaksi ini tidak ditemukan, sudah diproses, atau berisi game yang sudah kamu miliki."
        >
          <GlassButton to="/transactions" variant="primary">
            Lihat riwayat transaksi
          </GlassButton>
        </EmptyState>
      </div>
    )
  }

  if (!txnId && cartItems.length === 0 && stage === 'select') return <Navigate to="/cart" replace />

  const items = txn ? txn.items : cartItems.map((g) => ({ gameId: g.id, title: g.title, price: g.price, cover: g.cover }))
  const total = txn ? txn.total : cartTotal

  const chooseMethod = (m) => {
    setMethod(m.id)
    if (!m.channels.includes(channel)) setChannel(m.channels[0])
  }

  const payNow = () => {
    if (txnId) {
      updatePendingPayment(txnId, { paymentMethod: method, paymentChannel: channel })
      setStage('pending')
      return
    }
    const res = createTransaction({ gameIds: cartItems.map((g) => g.id), paymentMethod: method, paymentChannel: channel })
    if (!res.ok) {
      toast({ type: 'error', title: 'Transaksi gagal dibuat', description: res.error })
      return
    }
    setTxnId(res.transaction.id)
    setStage('pending')
    toast({ type: 'info', title: `Transaksi ${res.transaction.id} dibuat`, description: 'Status: Pending — menunggu pembayaran.' })
  }

  const simulate = (status) => {
    setStage('processing')
    timer.current = setTimeout(() => {
      const res = resolveTransaction(txnId, status)
      if (!res.ok) {
        toast({ type: 'error', title: 'Pembayaran tidak dapat diproses', description: res.error })
        setStage('pending')
        return
      }
      if (status === 'Success') {
        setStage('success')
        toast({ type: 'success', title: 'Pembayaran berhasil', description: `${res.transaction.items.length} game ditambahkan ke Game Library.` })
      } else {
        setStage('failed')
        toast({ type: 'error', title: 'Pembayaran gagal', description: 'Game tidak ditambahkan ke Library.' })
      }
    }, 1400)
  }

  const retry = () => {
    setTxnId(null)
    setStage('select')
  }

  const stepIndex = stage === 'success' ? 3 : 2

  return (
    <div className={`${CONTAINER} pt-10 pb-24 sm:pt-14`}>
      <Steps current={stepIndex} className="mb-8 overflow-x-auto no-scrollbar" />

      {stage === 'processing' && (
        <GlassPanel className="mx-auto max-w-[560px]">
          <LoadingState label="Memverifikasi pembayaran dengan penyedia layanan…" />
        </GlassPanel>
      )}

      {stage === 'success' && txn && <ResultSuccess txn={txn} navigate={navigate} />}
      {stage === 'failed' && txn && <ResultFailed txn={txn} resumed={Boolean(resumeId)} onRetry={retry} />}

      {(stage === 'select' || stage === 'pending') && (
        <>
          <PageHeader
            eyebrow="Pembayaran"
            title={stage === 'select' ? 'Pilih metode pembayaran' : 'Selesaikan pembayaran'}
            description={
              stage === 'select'
                ? 'Pilih metode simulasi yang ingin kamu gunakan, lalu tekan Bayar Sekarang.'
                : 'Transaksi sudah dibuat dengan status Pending. Gunakan panel simulasi untuk menentukan hasilnya.'
            }
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            {stage === 'select' ? (
              <GlassPanel className="p-5 sm:p-6">
                <h2 className="text-[15px] font-semibold text-white">Metode pembayaran</h2>
                <div className="mt-4 flex flex-col gap-3" role="radiogroup" aria-label="Metode pembayaran">
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = METHOD_ICONS[m.id]
                    const selected = method === m.id
                    return (
                      <div
                        key={m.id}
                        className={cn(
                          'rounded-2xl ring-1 transition ring-inset',
                          selected ? 'bg-white/[0.05] ring-[#E58A63]/60' : 'bg-white/[0.02] ring-white/10 hover:ring-white/20',
                        )}
                      >
                        <button
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => chooseMethod(m)}
                          className="flex w-full items-center gap-4 p-4 text-left"
                        >
                          <span
                            className={cn(
                              'grid size-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset',
                              selected ? 'bg-[#C85A32]/20 text-[#F2A07D] ring-[#C85A32]/40' : 'bg-white/[0.04] text-white/55 ring-white/10',
                            )}
                          >
                            <Icon className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[14.5px] font-semibold text-white">{m.label}</span>
                            <span className="mt-0.5 block text-[12.5px] text-white/50">{m.description}</span>
                          </span>
                          <span
                            aria-hidden
                            className={cn('grid size-5 shrink-0 place-items-center rounded-full ring-1 ring-inset', selected ? 'ring-[#E58A63]' : 'ring-white/25')}
                          >
                            {selected && <span className="size-2.5 rounded-full bg-[#E58A63]" />}
                          </span>
                        </button>
                        {selected && (
                          <div className="flex flex-wrap gap-2 px-4 pb-4 sm:pl-[76px]">
                            {m.channels.map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setChannel(c)}
                                aria-pressed={channel === c}
                                className={cn(
                                  'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ring-1 transition ring-inset',
                                  channel === c ? 'bg-white text-[#0B0E14] ring-white' : 'text-white/70 ring-white/15 hover:bg-white/[0.06] hover:text-white',
                                )}
                              >
                                {channel === c && <Check className="size-3.5" strokeWidth={3} />}
                                {c}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </GlassPanel>
            ) : (
              <PendingPanel txn={txn} countdown={countdown} onSimulate={simulate} onLater={() => navigate('/transactions')} onChange={() => setStage('select')} />
            )}

            <aside>
              <GlassPanel className="p-6 lg:sticky lg:top-[100px]">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-semibold text-white">Ringkasan pembayaran</h2>
                  {txn && <StatusBadge status={txn.status} />}
                </div>
                {txn && <p className="mt-1 text-[12.5px] text-white/45">ID {txn.id}</p>}
                <ul className="mt-5 flex flex-col gap-3">
                  {items.map((i) => (
                    <li key={i.gameId} className="flex items-center gap-3">
                      <img src={i.cover} alt="" className="h-10 w-16 shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                      <span className="min-w-0 flex-1 truncate text-[13.5px] text-white/80">{i.title}</span>
                      <span className="text-[13.5px] font-medium text-white/85">{formatCurrency(i.price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="my-5 h-px bg-white/[0.08]" />
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Metode</span>
                  <span className="font-medium text-white/85">
                    {method} · {channel}
                  </span>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <span className="text-[13.5px] text-white/60">Total</span>
                  <span className="text-[26px] leading-none font-bold tracking-[-0.02em] text-white">{formatCurrency(total)}</span>
                </div>
                {stage === 'select' && (
                  <>
                    <GlassButton variant="primary" size="lg" fullWidth onClick={payNow} disabled={!method || !channel} className="mt-6">
                      Bayar Sekarang
                    </GlassButton>
                    {!txnId && (
                      <GlassButton to="/checkout" variant="ghost" size="sm" fullWidth leftIcon={ArrowLeft} className="mt-2">
                        Kembali ke checkout
                      </GlassButton>
                    )}
                  </>
                )}
              </GlassPanel>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}

function PendingPanel({ txn, countdown, onSimulate, onLater, onChange }) {
  const { toast } = useToast()
  const { currentUser } = useAuth()
  if (!txn) return null
  const { paymentMethod: method, paymentChannel: channel } = txn

  const copy = (text, label) => {
    navigator.clipboard?.writeText(text.replace(/\s/g, '')).catch(() => {})
    toast({ type: 'success', title: `${label} disalin`, duration: 2200 })
  }

  let instruction
  if (method === 'Virtual Account') {
    const va = `${VA_PREFIX[channel] ?? '7777'}${digits(txn.id + currentUser.id, 12)}`.replace(/(\d{4})(?=\d)/g, '$1 ')
    instruction = (
      <CopyRow label={`Nomor Virtual Account ${channel}`} value={va} onCopy={() => copy(va, 'Nomor VA')} />
    )
  } else if (method === 'Bank Transfer') {
    const acc = BANK_ACCOUNTS[channel] ?? '000 000 0000'
    instruction = (
      <div className="flex flex-col gap-3">
        <CopyRow label={`Rekening ${channel} · a.n. PT GameHub Digital Indonesia`} value={acc} onCopy={() => copy(acc, 'Nomor rekening')} />
        <p className="text-[12.5px] text-white/45">Transfer tepat sesuai total agar pembayaran terverifikasi otomatis.</p>
      </div>
    )
  } else {
    instruction = (
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <div className="rounded-2xl bg-white p-2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
          <QrPattern seed={txn.id} size={148} />
        </div>
        <ol className="flex flex-col gap-2 text-[13px] text-white/65">
          <li>1. Buka aplikasi {channel} di ponselmu.</li>
          <li>2. Pilih menu Scan / Bayar, lalu pindai kode QR.</li>
          <li>3. Periksa nominal dan konfirmasi pembayaran.</li>
        </ol>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <StatusBadge status="Pending" size="md" />
            <span className="text-[13px] text-white/55">Menunggu pembayaran</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1.5 text-[12.5px] font-medium text-white/70 tabular-nums ring-1 ring-white/10 ring-inset">
            <Clock className="size-3.5" /> Bayar dalam {countdown}
          </span>
        </div>
        <p className="mt-4 text-[12.5px] text-white/45">
          {method} · {channel} · dibuat {formatDateTime(txn.createdAt)}
        </p>
        <div className="mt-5 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.07] ring-inset sm:p-5">{instruction}</div>
        <button type="button" onClick={onChange} className="mt-4 text-[13px] font-medium text-[#F2A07D] hover:text-[#FFC1A6]">
          Ganti metode pembayaran
        </button>
      </GlassPanel>

      <div className="relative rounded-[20px] border border-dashed border-white/20 bg-white/[0.02] p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase">
          <FlaskConical className="size-3.5" /> Panel simulasi · Frontend only
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-white/55">
          Tidak ada uang sungguhan yang diproses. Pilih hasil untuk mensimulasikan respons payment gateway.
        </p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <GlassButton variant="success" size="lg" leftIcon={CircleCheck} onClick={() => onSimulate('Success')} className="whitespace-normal">
            Simulasi Pembayaran Berhasil (Success)
          </GlassButton>
          <GlassButton variant="danger" size="lg" leftIcon={CircleX} onClick={() => onSimulate('Failed')} className="whitespace-normal">
            Simulasi Pembayaran Gagal (Failed)
          </GlassButton>
        </div>
        <GlassButton variant="ghost" size="sm" leftIcon={Clock} onClick={onLater} className="mt-3">
          Bayar nanti (tetap Pending)
        </GlassButton>
      </div>
    </div>
  )
}

function CopyRow({ label, value, onCopy }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[12px] text-white/45">{label}</p>
        <p className="mt-1 font-mono text-[20px] font-semibold tracking-[0.04em] break-all text-white sm:text-[22px]">{value}</p>
      </div>
      <GlassButton variant="glass" size="sm" leftIcon={Copy} onClick={onCopy}>
        Salin
      </GlassButton>
    </div>
  )
}

function ResultSuccess({ txn, navigate }) {
  return (
    <div className="mx-auto max-w-[620px] animate-rise">
      <GlassPanel className="overflow-hidden rounded-[28px] p-6 text-center sm:p-10">
        <div aria-hidden className="absolute -top-24 left-1/2 size-[300px] -translate-x-1/2 rounded-full bg-[#10B981]/25 blur-[90px]" />
        <div className="relative mx-auto grid size-[72px] place-items-center rounded-full bg-[#10B981]/15 ring-1 ring-[#10B981]/40 ring-inset">
          <CircleCheck className="size-9 text-[#34D399]" strokeWidth={1.8} />
        </div>
        <h1 className="relative mt-6 text-[28px] font-bold tracking-[-0.03em] text-white">Pembayaran Berhasil</h1>
        <p className="relative mx-auto mt-2 max-w-[440px] text-[14.5px] leading-relaxed text-white/60">
          Transaksi <span className="font-semibold text-white">{txn.id}</span> berstatus Success. {txn.items.length} game telah ditambahkan ke
          Game Library kamu.
        </p>

        <div className="relative mt-8 rounded-2xl bg-white/[0.035] p-5 text-left ring-1 ring-white/[0.08] ring-inset">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-white">
              <ReceiptText className="size-4 text-white/50" /> Struk pembayaran
            </p>
            <StatusBadge status="Success" />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-[12.5px]">
            <div>
              <dt className="text-white/45">ID transaksi</dt>
              <dd className="mt-0.5 font-medium text-white">{txn.id}</dd>
            </div>
            <div>
              <dt className="text-white/45">Tanggal</dt>
              <dd className="mt-0.5 font-medium text-white">{formatDateTime(txn.paidAt || txn.updatedAt)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-white/45">Metode pembayaran</dt>
              <dd className="mt-0.5 font-medium text-white">
                {txn.paymentMethod} · {txn.paymentChannel}
              </dd>
            </div>
          </dl>
          <ul className="mt-4 divide-y divide-white/[0.06] border-t border-white/[0.07]">
            {txn.items.map((i) => (
              <li key={i.gameId} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <span className="truncate text-white/80">{i.title}</span>
                <span className="font-medium text-white">{formatCurrency(i.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] pt-3">
            <span className="text-[13px] text-white/55">Total dibayar</span>
            <span className="text-[20px] font-bold text-white">{formatCurrency(txn.total)}</span>
          </div>
        </div>

        <div className="relative mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          <GlassButton variant="primary" size="lg" leftIcon={Library} onClick={() => navigate('/library')}>
            Buka Game Library
          </GlassButton>
          <GlassButton variant="glass" size="lg" to="/transactions">
            Riwayat transaksi
          </GlassButton>
        </div>
      </GlassPanel>
    </div>
  )
}

function ResultFailed({ txn, resumed, onRetry }) {
  return (
    <div className="mx-auto max-w-[620px] animate-rise">
      <GlassPanel className="overflow-hidden rounded-[28px] p-6 text-center sm:p-10">
        <div aria-hidden className="absolute -top-24 left-1/2 size-[300px] -translate-x-1/2 rounded-full bg-[#EF4444]/20 blur-[90px]" />
        <div className="relative mx-auto grid size-[72px] place-items-center rounded-full bg-[#EF4444]/15 ring-1 ring-[#EF4444]/40 ring-inset">
          <CircleX className="size-9 text-[#F87171]" strokeWidth={1.8} />
        </div>
        <h1 className="relative mt-6 text-[28px] font-bold tracking-[-0.03em] text-white">Pembayaran Gagal</h1>
        <p className="relative mx-auto mt-2 max-w-[460px] text-[14.5px] leading-relaxed text-white/60">
          Transaksi <span className="font-semibold text-white">{txn.id}</span> berstatus Failed. Game tidak ditambahkan ke Library
          {resumed ? '.' : ' dan tetap tersedia di keranjang.'}
        </p>
        <div role="alert" className="relative mx-auto mt-6 flex max-w-[460px] items-start gap-2.5 rounded-2xl bg-[#EF4444]/10 px-4 py-3 text-left text-[13px] text-[#FCA5A5] ring-1 ring-[#EF4444]/25 ring-inset">
          <CircleX className="mt-px size-4 shrink-0" />
          Penyedia pembayaran menolak transaksi (simulasi). Silakan coba lagi atau gunakan metode lain.
        </div>
        <div className="relative mt-8 flex flex-col justify-center gap-2.5 sm:flex-row">
          {resumed ? (
            <GlassButton variant="primary" size="lg" to="/catalog" leftIcon={ShoppingBag}>
              Kembali ke katalog
            </GlassButton>
          ) : (
            <GlassButton variant="primary" size="lg" leftIcon={RotateCcw} onClick={onRetry}>
              Coba Lagi
            </GlassButton>
          )}
          <GlassButton variant="glass" size="lg" to={resumed ? '/transactions' : '/cart'}>
            {resumed ? 'Riwayat transaksi' : 'Kembali ke keranjang'}
          </GlassButton>
        </div>
      </GlassPanel>
    </div>
  )
}
