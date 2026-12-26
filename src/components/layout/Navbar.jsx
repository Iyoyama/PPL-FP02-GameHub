import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { History, LayoutDashboard, Library, LogIn, LogOut, Menu, Search, ShoppingBag, UserPlus, UserRound, X } from 'lucide-react'
import Logo from '../common/Logo'
import GlassButton from '../common/GlassButton'
import Avatar from '../common/Avatar'
import UserMenu from './UserMenu'
import SearchDialog from './SearchDialog'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import cn from '../../utils/cn'

function isTypingTarget(el) {
  return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
}

export default function Navbar() {
  const { currentUser, isAdmin, isCustomer } = useAuth()
  const { cartCount } = useStore()
  const location = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [lastPath, setLastPath] = useState(location.pathname)

  // Close the mobile drawer on navigation.
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    if (drawerOpen) setDrawerOpen(false)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !isTypingTarget(e.target)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/catalog', label: 'Catalog' },
    ...(isCustomer ? [{ to: '/library', label: 'Library' }] : []),
  ]

  return (
    <header className="sticky top-0 z-50 h-[76px] w-full rounded-none">
      {/* Blur lives on a sibling layer so dropdowns can apply their own backdrop blur. */}
      <div aria-hidden className="absolute inset-0 border-b border-white/12 bg-[#0E121B]/65 backdrop-blur-2xl backdrop-saturate-150" />
      <div className="relative mx-auto flex h-full max-w-[1320px] items-center gap-4 px-4 md:px-[60px]">
        <Logo />

        <nav aria-label="Navigasi utama" className="ml-6 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'relative flex h-9 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium transition-colors',
                  isActive ? 'bg-white/[0.06] text-white' : 'text-white/60 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      'size-1.5 rounded-full bg-[#E58A63] shadow-[0_0_10px_2px_rgba(229,138,99,0.55)] transition-all duration-300',
                      isActive ? 'scale-100 opacity-100' : 'w-0 scale-0 opacity-0',
                    )}
                  />
                  {link.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="glass glass-edge relative hidden h-10 w-[210px] items-center gap-2.5 rounded-full pr-2 pl-3.5 text-[13.5px] text-white/45 transition hover:bg-white/[0.07] hover:text-white/75 lg:flex xl:w-[250px]"
          >
            <Search className="size-4" />
            Cari game…
            <kbd className="ml-auto grid h-6 min-w-6 place-items-center rounded-md bg-white/[0.06] px-1.5 text-[11px] font-medium text-white/45 ring-1 ring-white/10">
              /
            </kbd>
          </button>
          <GlassButton
            variant="glass"
            size="icon"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari game"
            leftIcon={Search}
            className="lg:hidden"
          />

          {!isAdmin && (
            <Link
              to="/cart"
              aria-label={`Keranjang, ${cartCount} item`}
              className="glass glass-edge relative flex h-10 items-center gap-2 rounded-full pr-1.5 pl-3 text-[13.5px] font-medium text-white/85 transition hover:bg-white/[0.08] hover:text-white"
            >
              <ShoppingBag className="size-[17px]" />
              <span className="hidden sm:inline">Keranjang</span>
              <span
                key={cartCount}
                className={cn(
                  'grid h-7 min-w-7 animate-pop place-items-center rounded-full px-1.5 text-[12px] font-semibold',
                  cartCount > 0
                    ? 'bg-linear-to-br from-[#C85A32] to-[#A84320] text-white shadow-[0_4px_14px_-4px_rgba(200,90,50,0.8)]'
                    : 'bg-white/[0.07] text-white/55',
                )}
              >
                {cartCount}
              </span>
            </Link>
          )}

          {isAdmin && (
            <GlassButton to="/admin" variant="glass" size="sm" leftIcon={LayoutDashboard} className="hidden h-10 sm:inline-flex">
              Admin Panel
            </GlassButton>
          )}

          <div className="hidden items-center gap-2 lg:flex">
            {currentUser ? (
              <UserMenu />
            ) : (
              <>
                <GlassButton to="/login" variant="ghost" size="sm" className="h-10">
                  Login
                </GlassButton>
                <GlassButton to="/register" variant="primary" size="sm" className="h-10 px-5">
                  Register
                </GlassButton>
              </>
            )}
          </div>

          <GlassButton
            variant="glass"
            size="icon"
            onClick={() => setDrawerOpen(true)}
            aria-label="Buka menu"
            aria-expanded={drawerOpen}
            leftIcon={Menu}
            className="lg:hidden"
          />
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      {drawerOpen && <MobileDrawer links={links} onClose={() => setDrawerOpen(false)} onSearch={() => setSearchOpen(true)} />}
    </header>
  )
}

function MobileDrawer({ links, onClose, onSearch }) {
  const { currentUser, isAdmin, logout } = useAuth()
  const { cartCount } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const accountLinks = currentUser
    ? isAdmin
      ? [
          { to: '/admin', label: 'Admin Panel', icon: LayoutDashboard },
          { to: '/profile', label: 'Profil Saya', icon: UserRound },
        ]
      : [
          { to: '/profile', label: 'Profil Saya', icon: UserRound },
          { to: '/library', label: 'Game Library', icon: Library },
          { to: '/transactions', label: 'Riwayat Transaksi', icon: History },
          { to: '/cart', label: `Keranjang (${cartCount})`, icon: ShoppingBag },
        ]
    : []

  return createPortal(
    <div className="fixed inset-0 z-[90] lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        className="glass-strong absolute inset-y-0 right-0 flex w-[min(360px,88vw)] animate-drawer-in flex-col border-l border-white/10"
      >
        <div className="flex h-[76px] items-center justify-between px-5">
          <Logo />
          <GlassButton variant="ghost" size="icon" onClick={onClose} aria-label="Tutup menu" leftIcon={X} />
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <button
            type="button"
            onClick={() => {
              onClose()
              onSearch()
            }}
            className="glass glass-edge relative mb-6 flex h-12 w-full items-center gap-3 rounded-2xl px-4 text-[14px] text-white/50"
          >
            <Search className="size-4" /> Cari game…
          </button>

          <nav className="flex flex-col gap-1" aria-label="Navigasi utama">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'flex h-12 items-center gap-3 rounded-2xl px-4 text-[16px] font-semibold transition',
                    isActive ? 'bg-white/[0.07] text-white' : 'text-white/65 hover:bg-white/[0.04] hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('size-1.5 rounded-full', isActive ? 'bg-[#E58A63] shadow-[0_0_10px_2px_rgba(229,138,99,0.55)]' : 'bg-white/15')} />
                    {link.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="my-6 h-px bg-white/[0.08]" />

          {currentUser ? (
            <>
              <div className="mb-3 flex items-center gap-3 px-1">
                <Avatar value={currentUser.avatar} name={currentUser.username} size={42} />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-white">{currentUser.username}</p>
                  <p className="truncate text-[12.5px] text-white/45">{currentUser.email}</p>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                {accountLinks.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className="flex h-11 items-center gap-3 rounded-xl px-4 text-[14px] font-medium text-white/75 hover:bg-white/[0.05] hover:text-white">
                    <Icon className="size-4 text-white/45" /> {label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    onClose()
                    toast({ type: 'info', title: 'Kamu telah keluar' })
                    navigate('/')
                  }}
                  className="flex h-11 items-center gap-3 rounded-xl px-4 text-[14px] font-medium text-[#FCA5A5] hover:bg-[#EF4444]/10"
                >
                  <LogOut className="size-4" /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2.5">
              <GlassButton to="/login" variant="glass" size="lg" fullWidth leftIcon={LogIn}>
                Login
              </GlassButton>
              <GlassButton to="/register" variant="primary" size="lg" fullWidth leftIcon={UserPlus}>
                Register
              </GlassButton>
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body,
  )
}
