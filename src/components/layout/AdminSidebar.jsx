import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Gamepad2, LayoutDashboard, LogOut, MessageSquareText, Receipt, Store, Tags, Users } from 'lucide-react'
import Logo from '../common/Logo'
import Avatar from '../common/Avatar'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'
import useToast from '../../hooks/useToast'
import cn from '../../utils/cn'

export default function AdminSidebar({ onNavigate }) {
  const { currentUser, logout, users } = useAuth()
  const { games, categories, transactions, reviews } = useStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  const pendingCount = transactions.filter((t) => t.status === 'Pending').length
  const hiddenCount = reviews.filter((r) => r.hidden).length

  const groups = [
    {
      label: 'Ringkasan',
      items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
    },
    {
      label: 'Katalog',
      items: [
        { to: '/admin/games', label: 'Game', icon: Gamepad2, count: games.length },
        { to: '/admin/categories', label: 'Kategori', icon: Tags, count: categories.length },
      ],
    },
    {
      label: 'Operasional',
      items: [
        { to: '/admin/users', label: 'Pengguna', icon: Users, count: users.length },
        { to: '/admin/transactions', label: 'Transaksi', icon: Receipt, badge: pendingCount ? `${pendingCount} pending` : null },
        { to: '/admin/reviews', label: 'Moderasi Review', icon: MessageSquareText, badge: hiddenCount ? `${hiddenCount} disembunyikan` : null },
      ],
    },
  ]

  return (
    <div className="flex h-full flex-col border-r border-white/[0.07] bg-[#0A0D13]/85 backdrop-blur-2xl">
      <div className="flex h-[76px] items-center gap-2 px-6">
        <Logo
          to="/admin"
          suffix={
            <span className="rounded-full bg-[#C85A32]/15 px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.12em] text-[#F2A07D] uppercase ring-1 ring-inset ring-[#C85A32]/35">
              Admin
            </span>
          }
        />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-2 pb-6" aria-label="Navigasi admin">
        {groups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-3 pb-2 text-[10.5px] font-semibold tracking-[0.18em] text-white/30 uppercase">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map(({ to, label, icon: Icon, end, count, badge }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors',
                        isActive ? 'bg-white/[0.07] text-white' : 'text-white/55 hover:bg-white/[0.035] hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          aria-hidden
                          className={cn(
                            'absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#E58A63] transition-opacity',
                            isActive ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <Icon className={cn('size-[18px]', isActive ? 'text-[#F2A07D]' : 'text-white/40 group-hover:text-white/70')} />
                        <span className="flex-1 truncate">{label}</span>
                        {badge ? (
                          <span className="rounded-full bg-[#F59E0B]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#FCD34D]">{badge}</span>
                        ) : (
                          count != null && <span className="text-[12px] text-white/30 tabular-nums">{count}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="mb-2 flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] font-medium text-white/60 transition hover:bg-white/[0.04] hover:text-white"
        >
          <Store className="size-4" /> Lihat Toko
        </Link>
        {currentUser && (
          <div className="flex items-center gap-3 rounded-2xl bg-white/[0.03] p-2.5 ring-1 ring-inset ring-white/[0.06]">
            <Avatar value={currentUser.avatar} name={currentUser.username} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-white">{currentUser.username}</p>
              <p className="truncate text-[11.5px] text-white/40">Administrator</p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout()
                toast({ type: 'info', title: 'Kamu telah keluar dari panel admin' })
                navigate('/')
              }}
              aria-label="Logout"
              title="Logout"
              className="grid size-9 place-items-center rounded-xl text-white/45 transition hover:bg-[#EF4444]/12 hover:text-[#FCA5A5]"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
