export const PRICE_PRESETS = [
  { id: 'all', label: 'Semua harga', min: '', max: '' },
  { id: 'under-200', label: 'Di bawah Rp 200.000', min: '', max: '199999' },
  { id: '200-350', label: 'Rp 200.000 – Rp 350.000', min: '200000', max: '350000' },
  { id: 'above-350', label: 'Di atas Rp 350.000', min: '350001', max: '' },
]

export const SORT_OPTIONS = [
  { id: 'popular', label: 'Terpopuler' },
  { id: 'rating', label: 'Rating tertinggi' },
  { id: 'price-asc', label: 'Harga terendah' },
  { id: 'price-desc', label: 'Harga tertinggi' },
  { id: 'newest', label: 'Rilis terbaru' },
  { id: 'title', label: 'Judul A–Z' },
]

export function matchPreset(min, max) {
  return PRICE_PRESETS.find((p) => p.min === (min ?? '') && p.max === (max ?? ''))?.id ?? null
}
