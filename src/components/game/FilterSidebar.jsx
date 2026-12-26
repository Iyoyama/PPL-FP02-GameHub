import { Check, RotateCcw } from 'lucide-react'
import GlassPanel from '../common/GlassPanel'
import { PRICE_PRESETS, matchPreset } from '../../utils/catalog'
import { fieldClasses } from '../common/Input'
import cn from '../../utils/cn'

export default function FilterSidebar({
  categories,
  genreCounts,
  selectedGenres,
  onToggleGenre,
  minPrice,
  maxPrice,
  onPriceChange,
  onReset,
  activeCount,
  className,
  bare = false,
}) {
  const preset = matchPreset(minPrice, maxPrice)
  const rangeInvalid = minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)
  const Wrapper = bare ? 'div' : GlassPanel

  return (
    <Wrapper className={cn(!bare && 'p-5', className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-white">Filter</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <RotateCcw className="size-3.5" /> Reset
        </button>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">Genre</legend>
        <div className="flex flex-col gap-0.5">
          {categories.map((c) => {
            const checked = selectedGenres.includes(c.id)
            const count = genreCounts.get(c.id) ?? 0
            return (
              <label
                key={c.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors',
                  checked ? 'bg-white/[0.06]' : 'hover:bg-white/[0.035]',
                )}
              >
                <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => onToggleGenre(c.id)} />
                <span
                  aria-hidden
                  className={cn(
                    'grid size-[18px] shrink-0 place-items-center rounded-[6px] ring-1 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#E58A63] ring-inset',
                    checked ? 'bg-linear-to-br from-[#C85A32] to-[#A84320] ring-[#E58A63]/60' : 'bg-white/[0.03] ring-white/20',
                  )}
                >
                  {checked && <Check className="size-3 text-white" strokeWidth={3} />}
                </span>
                <span className={cn('flex-1 text-[13.5px]', checked ? 'font-medium text-white' : 'text-white/70')}>{c.name}</span>
                <span className="text-[12px] text-white/35 tabular-nums">{count}</span>
              </label>
            )
          })}
          {categories.length === 0 && <p className="px-2.5 text-[13px] text-white/45">Belum ada kategori.</p>}
        </div>
      </fieldset>

      <div className="my-5 h-px bg-white/[0.07]" />

      <fieldset>
        <legend className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">Rentang harga</legend>
        <div className="flex flex-col gap-1.5">
          {PRICE_PRESETS.map((p) => {
            const checked = preset === p.id
            return (
              <label
                key={p.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors',
                  checked ? 'bg-white/[0.06]' : 'hover:bg-white/[0.035]',
                )}
              >
                <input
                  type="radio"
                  name="price-preset"
                  className="peer sr-only"
                  checked={checked}
                  onChange={() => onPriceChange({ min: p.min, max: p.max })}
                />
                <span
                  aria-hidden
                  className={cn(
                    'grid size-[18px] shrink-0 place-items-center rounded-full ring-1 transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#E58A63] ring-inset',
                    checked ? 'ring-[#E58A63]' : 'ring-white/20',
                  )}
                >
                  {checked && <span className="size-2 rounded-full bg-[#E58A63]" />}
                </span>
                <span className={cn('text-[13.5px]', checked ? 'font-medium text-white' : 'text-white/70')}>{p.label}</span>
              </label>
            )
          })}
        </div>

        <p className="mt-4 mb-2 text-[12px] font-medium text-white/50">Atau tentukan sendiri</p>
        <div className="grid grid-cols-2 gap-2">
          <PriceInput label="Min" value={minPrice} onChange={(v) => onPriceChange({ min: v, max: maxPrice })} invalid={rangeInvalid} />
          <PriceInput label="Maks" value={maxPrice} onChange={(v) => onPriceChange({ min: minPrice, max: v })} invalid={rangeInvalid} />
        </div>
        {rangeInvalid && (
          <p role="alert" className="mt-2 text-[12px] text-[#FCA5A5]">
            Harga minimum tidak boleh melebihi harga maksimum.
          </p>
        )}
      </fieldset>
    </Wrapper>
  )
}

function PriceInput({ label, value, onChange, invalid }) {
  return (
    <label className="relative block">
      <span className="sr-only">Harga {label}</span>
      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[12px] font-medium text-white/40">Rp</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d]/g, ''))}
        className={cn(fieldClasses, 'h-10 pr-2 pl-9 text-[13px]', invalid && 'ring-[#EF4444]/60')}
      />
    </label>
  )
}
