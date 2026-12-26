import cn from '../../utils/cn'

export default function Switch({ checked, onChange, label, disabled = false, size = 'md' }) {
  const small = size === 'sm'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex shrink-0 items-center rounded-full ring-1 transition-colors duration-200 ring-inset disabled:cursor-not-allowed disabled:opacity-50',
        small ? 'h-5 w-9' : 'h-6 w-11',
        checked ? 'bg-linear-to-r from-[#C85A32] to-[#A84320] ring-[#E58A63]/50' : 'bg-white/[0.08] ring-white/15',
      )}
    >
      <span
        className={cn(
          'inline-block rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.4)] transition-transform duration-200',
          small ? 'size-3.5' : 'size-[18px]',
          checked ? (small ? 'translate-x-[18px]' : 'translate-x-[22px]') : 'translate-x-[3px]',
        )}
      />
    </button>
  )
}
