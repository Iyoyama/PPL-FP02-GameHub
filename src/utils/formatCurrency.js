const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** Formats a number as Indonesian Rupiah, e.g. 249000 → "Rp 249.000". */
export default function formatCurrency(value) {
  return rupiah.format(Number(value) || 0)
}

export function isComingSoon(game) {
  return Boolean(game?.comingSoon || String(game?.releaseDate || '').toUpperCase() === 'TBD')
}

const decimal = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const integer = new Intl.NumberFormat('id-ID')

/** 4.75 → "4,8" */
export function formatRating(value) {
  return decimal.format(Number(value) || 0)
}

export function formatNumber(value) {
  return integer.format(Number(value) || 0)
}

/** Compact rupiah for chart axes, e.g. 2400000 → "Rp 2,4 jt". */
export function formatCompactCurrency(value) {
  const v = Number(value) || 0
  if (v >= 1_000_000) return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(v / 1_000_000)} jt`
  if (v >= 1_000) return `Rp ${integer.format(Math.round(v / 1_000))} rb`
  return `Rp ${integer.format(v)}`
}

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const longDateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

export function formatDate(value) {
  if (!value) return '-'
  return dateFmt.format(new Date(value))
}

export function formatDateTime(value) {
  if (!value) return '-'
  // id-ID separates hours and minutes with "." — show "14:20" for readability.
  return dateTimeFmt.format(new Date(value)).replace(/(\d{2})\.(\d{2})/, '$1:$2')
}

export function formatLongDate(value) {
  if (!value) return '-'
  if (String(value).toUpperCase() === 'TBD') return 'TBD'
  return longDateFmt.format(new Date(value))
}
