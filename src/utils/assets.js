const EXTERNAL_OR_SCHEME = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i
const PUBLIC_ASSET_SUBPATH = /(?:^|\/)((?:images|icons)\/.+|favicon\.png(?:[?#].*)?)$/

/**
 * Resolves a file in /public respecting the deployed Vite BASE_URL.
 * Idempotent and resilient against stale base prefixes persisted in localStorage
 * (e.g. "/images/games/..." vs "/PPL-FP02-GameHub/images/games/...").
 */
export default function asset(path) {
  if (typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (!trimmed) return ''
  if (EXTERNAL_OR_SCHEME.test(trimmed)) return trimmed

  const rawBase = import.meta.env.BASE_URL || '/'
  const normalizedBase = rawBase === './' || rawBase === '.' ? '.' : rawBase.replace(/\/+$/, '')

  let clean = trimmed.replace(/^\.\//, '')
  if (normalizedBase && normalizedBase !== '.' && clean.startsWith(`${normalizedBase}/`)) {
    clean = clean.slice(normalizedBase.length + 1)
  } else {
    const publicMatch = clean.match(PUBLIC_ASSET_SUBPATH)
    if (publicMatch) {
      clean = publicMatch[1]
    }
  }
  clean = clean.replace(/^\/+/, '')

  return `${normalizedBase}/${clean}`
}
