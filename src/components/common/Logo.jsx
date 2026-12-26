import { Link } from 'react-router-dom'
import cn from '../../utils/cn'

export function LogoMark({ size = 32, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="gh-mark" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E58A63" />
          <stop offset="0.55" stopColor="#C85A32" />
          <stop offset="1" stopColor="#8F3618" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#gh-mark)" />
      <rect x="1.5" y="1.5" width="29" height="29" rx="8.5" stroke="white" strokeOpacity="0.28" />
      <path
        d="M21.5 11.2A7 7 0 1 0 23 16.6h-6.4"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="10" r="1.6" fill="white" fillOpacity="0.9" />
    </svg>
  )
}

export default function Logo({ to = '/', className, suffix }) {
  return (
    <Link to={to} className={cn('group flex shrink-0 items-center gap-2.5', className)} aria-label="GameHub beranda">
      <LogoMark className="transition-transform duration-300 group-hover:rotate-[-6deg]" />
      <span className="text-[17px] font-semibold tracking-[-0.02em] text-white">
        Game<span className="text-white/70">Hub</span>
      </span>
      {suffix}
    </Link>
  )
}
