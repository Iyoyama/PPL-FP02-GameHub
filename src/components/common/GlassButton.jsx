import { Link } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import cn from '../../utils/cn'

const base =
  'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[-0.005em] select-none transition-[transform,background-color,box-shadow,filter,color,opacity] duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100'

const sizes = {
  xs: 'h-8 px-3 text-[12px] [&_svg]:size-3.5',
  sm: 'h-9 px-4 text-[13px] [&_svg]:size-4',
  md: 'h-11 px-5 text-sm [&_svg]:size-4',
  lg: 'h-12 px-6 text-[15px] [&_svg]:size-[18px]',
  icon: 'size-10 [&_svg]:size-[18px]',
  'icon-sm': 'size-8 [&_svg]:size-4',
}

const variants = {
  primary:
    'text-white font-semibold bg-linear-to-br from-[#C85A32] to-[#A84320] shadow-[0_10px_30px_-12px_rgba(200,90,50,0.8),inset_0_1px_0_rgba(255,255,255,0.22)] hover:brightness-110 hover:shadow-[0_16px_40px_-12px_rgba(200,90,50,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] disabled:hover:brightness-100',
  glass: 'glass glass-edge text-white/90 hover:bg-white/[0.09] hover:text-white',
  ghost: 'text-white/70 hover:bg-white/[0.06] hover:text-white',
  subtle: 'bg-white/[0.05] text-white/85 ring-1 ring-inset ring-white/10 hover:bg-white/[0.09] hover:text-white',
  danger: 'bg-[#EF4444]/14 text-[#FECACA] ring-1 ring-inset ring-[#EF4444]/35 hover:bg-[#EF4444]/24',
  success: 'bg-[#10B981]/14 text-[#A7F3D0] ring-1 ring-inset ring-[#10B981]/35 hover:bg-[#10B981]/24',
}

export default function GlassButton({
  variant = 'glass',
  size = 'md',
  to,
  href,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  loading = false,
  fullWidth = false,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}) {
  const classes = cn(base, sizes[size], variants[variant], fullWidth && 'w-full', className)
  const content = (
    <>
      {loading ? <LoaderCircle className="animate-spin" aria-hidden /> : LeftIcon && <LeftIcon aria-hidden />}
      {children != null && <span className="truncate">{children}</span>}
      {RightIcon && <RightIcon aria-hidden className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />}
    </>
  )

  if (to && !disabled) {
    return (
      <Link to={to} className={cn('group/btn', classes)} {...rest}>
        {content}
      </Link>
    )
  }
  if (href && !disabled) {
    return (
      <a href={href} className={cn('group/btn', classes)} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type={type} className={cn('group/btn', classes)} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  )
}
