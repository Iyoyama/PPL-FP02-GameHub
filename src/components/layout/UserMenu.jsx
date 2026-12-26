import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, History, LayoutDashboard, Library, LogOut, UserRound } from 'lucide-react'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import useToast from '../../hooks/useToast'
import cn from '../../utils/cn'

export default function UserMenu() {
  const { currentUser, isAdmin, logout } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!currentUser) return null

  const items = isAdmin
    ? [
        { to: '/admin', label: 'Admin Panel', icon: LayoutDashboard },
        { to: '/profile', label: 'Profil Saya', icon: UserRound },
      ]
    : [
        { to: '/profile', label: 'Profil Saya', icon: UserRound },
        { to: '/library', label: 'Game Library', icon: Library },
        { to: '/transactions', label: 'Riwayat Transaksi', icon: History },
      ]

  const handleLogout = () => {
    setOpen(false)
    logout()
    toast({ type: 'info', title: 'Kamu telah keluar', description: 'Sampai jumpa di petualangan berikutnya.' })
    navigate('/')
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="glass glass-edge relative flex h-10 items-center gap-2 rounded-full py-1 pr-3 pl-1 text-white/85 transition hover:bg-white/[0.08] hover:text-white"
      >
        <Avatar value={currentUser.avatar} name={currentUser.username} size={32} />
        <span className="hidden max-w-[120px] truncate text-[13.5px] font-medium xl:block">{currentUser.username}</span>
        <ChevronDown className={cn('size-4 text-white/50 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="glass-strong glass-edge absolute top-[calc(100%+12px)] right-0 z-50 w-[272px] animate-pop rounded-[20px] p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center gap-3 rounded-2xl px-3 py-3">
            <Avatar value={currentUser.avatar} name={currentUser.username} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-white">{currentUser.username}</p>
              <p className="truncate text-[12px] text-white/45">{currentUser.email}</p>
            </div>
          </div>
          <div className="px-3 pb-2">
            <StatusBadge status={currentUser.role} size="xs" />
          </div>
          <div className="my-1 h-px bg-white/[0.07]" />
          {items.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-white/75 transition hover:bg-white/[0.06] hover:text-white"
            >
              <Icon className="size-4 text-white/45" />
              {label}
            </Link>
          ))}
          <div className="my-1 h-px bg-white/[0.07]" />
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium text-[#FCA5A5] transition hover:bg-[#EF4444]/10"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
