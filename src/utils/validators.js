export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERNAME_PATTERN = /^[a-zA-Z0-9._]{3,20}$/

export function isBlank(value) {
  return value == null || String(value).trim() === ''
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim())
}

export function isValidUrlOrPath(value) {
  const v = String(value || '').trim()
  if (!v) return false
  if (v.startsWith('/') || v.startsWith('./') || /^(?:images|icons)\//.test(v)) return true
  try {
    const url = new URL(v)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** FR-01 */
export function validateLogin({ identifier, password }) {
  const errors = {}
  if (isBlank(identifier)) errors.identifier = 'Email atau username wajib diisi.'
  if (isBlank(password)) errors.password = 'Password wajib diisi.'
  return errors
}

export function validateUsername(username, users = [], currentUserId = null) {
  const value = String(username || '').trim()
  if (!value) return 'Username wajib diisi.'
  if (!USERNAME_PATTERN.test(value)) return 'Gunakan 3–20 karakter: huruf, angka, titik, atau garis bawah.'
  const taken = users.some((u) => u.id !== currentUserId && u.username.toLowerCase() === value.toLowerCase())
  if (taken) return 'Username sudah digunakan.'
  return null
}

/** FR-02, BR-01 */
export function validateRegister({ username, email, password, confirmPassword }, users = []) {
  const errors = {}
  const usernameError = validateUsername(username, users)
  if (usernameError) errors.username = usernameError

  if (isBlank(email)) errors.email = 'Email wajib diisi.'
  else if (!isValidEmail(email)) errors.email = 'Format email tidak valid.'
  else if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
    errors.email = 'Email sudah terdaftar. Gunakan email lain.'

  if (isBlank(password)) errors.password = 'Password wajib diisi.'
  else if (password.length < 6) errors.password = 'Password minimal 6 karakter.'

  if (isBlank(confirmPassword)) errors.confirmPassword = 'Konfirmasi password wajib diisi.'
  else if (password !== confirmPassword) errors.confirmPassword = 'Password dan konfirmasi password tidak sama.'
  return errors
}

/** BR-08 */
export function validateRating(rating) {
  const n = Number(rating)
  if (!Number.isInteger(n) || n < 1 || n > 5) return 'Rating harus bernilai 1 sampai 5 bintang.'
  return null
}

export function validateReview({ rating, comment }) {
  const errors = {}
  const ratingError = validateRating(rating)
  if (ratingError) errors.rating = ratingError
  const text = String(comment || '').trim()
  if (!text) errors.comment = 'Komentar wajib diisi.'
  else if (text.length < 10) errors.comment = 'Komentar minimal 10 karakter.'
  else if (text.length > 600) errors.comment = 'Komentar maksimal 600 karakter.'
  return errors
}

const REQUIREMENT_FIELDS = ['os', 'processor', 'memory', 'graphics', 'storage']

/** FR-17 */
export function validateGame(form, games = [], editingId = null) {
  const errors = {}
  const title = String(form.title || '').trim()
  if (!title) errors.title = 'Nama game wajib diisi.'
  else if (games.some((g) => g.id !== editingId && g.title.toLowerCase() === title.toLowerCase()))
    errors.title = 'Game dengan nama ini sudah ada.'
  if (isBlank(form.developer)) errors.developer = 'Developer wajib diisi.'
  if (!form.genres || form.genres.length === 0) errors.genres = 'Pilih minimal satu genre.'
  if (isBlank(form.description) || String(form.description).trim().length < 30)
    errors.description = 'Deskripsi minimal 30 karakter.'
  const price = Number(form.price)
  if (form.price === '' || Number.isNaN(price)) errors.price = 'Harga wajib diisi.'
  else if (!Number.isInteger(price) || price < 1000 || price > 10_000_000)
    errors.price = 'Harga harus bilangan bulat antara Rp 1.000 dan Rp 10.000.000.'
  if (!isValidUrlOrPath(form.cover)) errors.cover = 'Masukkan URL cover yang valid.'
  const shots = (form.screenshots || []).filter((s) => !isBlank(s))
  if (shots.some((s) => !isValidUrlOrPath(s))) errors.screenshots = 'Salah satu URL screenshot tidak valid.'
  if (REQUIREMENT_FIELDS.some((f) => isBlank(form.minimumRequirements?.[f])))
    errors.minimumRequirements = 'Lengkapi semua kolom minimum requirements.'
  if (REQUIREMENT_FIELDS.some((f) => isBlank(form.recommendedRequirements?.[f])))
    errors.recommendedRequirements = 'Lengkapi semua kolom recommended requirements.'
  if (!['Published', 'Draft'].includes(form.status)) errors.status = 'Pilih status publikasi.'
  return errors
}

/** FR-18 */
export function validateCategory(form, categories = [], editingId = null) {
  const errors = {}
  const name = String(form.name || '').trim()
  if (!name) errors.name = 'Nama kategori wajib diisi.'
  else if (name.length > 24) errors.name = 'Nama kategori maksimal 24 karakter.'
  else if (categories.some((c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase()))
    errors.name = 'Kategori dengan nama ini sudah ada.'
  if (String(form.description || '').length > 140) errors.description = 'Deskripsi maksimal 140 karakter.'
  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}
