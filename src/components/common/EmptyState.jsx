import cn from '../../utils/cn'

export default function EmptyState({ icon: Icon, title, description, children, className, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'py-10' : 'py-16 sm:py-20', className)}>
      {Icon && (
        <div className="relative mb-5">
          <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-[#C85A32]/20 blur-2xl" />
          <div className="glass glass-edge relative grid size-16 place-items-center rounded-[20px]">
            <Icon className="size-7 text-white/75" strokeWidth={1.6} />
          </div>
        </div>
      )}
      <h3 className="text-lg font-semibold tracking-[-0.01em] text-white">{title}</h3>
      {description && <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-white/55">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>}
    </div>
  )
}
