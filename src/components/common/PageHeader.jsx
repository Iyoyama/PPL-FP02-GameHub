import cn from '../../utils/cn'

export default function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={cn('flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2.5 text-[11.5px] font-semibold tracking-[0.18em] text-[#E58A63] uppercase">{eyebrow}</p>
        )}
        <h1 className="text-[28px] leading-[1.1] font-bold tracking-[-0.025em] text-white sm:text-[34px]">{title}</h1>
        {description && <p className="mt-2.5 max-w-[620px] text-[14.5px] leading-relaxed text-white/55">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
