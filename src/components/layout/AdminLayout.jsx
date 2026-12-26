import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import AdminSidebar from './AdminSidebar'
import Logo from '../common/Logo'
import GlassButton from '../common/GlassButton'

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    if (drawerOpen) setDrawerOpen(false)
  }

  useEffect(() => {
    if (!drawerOpen) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [drawerOpen])

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#0B0E14]">
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute -top-48 right-[-10%] size-[640px] rounded-full bg-[#C85A32]/[0.08] blur-[140px]" />
        <div className="absolute top-[30%] left-[10%] size-[520px] rounded-full bg-[#1E3A8A]/[0.16] blur-[140px]" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">
        <AdminSidebar />
      </aside>

      <header className="sticky top-0 z-30 h-16 lg:hidden">
        <div aria-hidden className="absolute inset-0 border-b border-white/10 bg-[#0E121B]/70 backdrop-blur-2xl" />
        <div className="relative flex h-full items-center justify-between px-4 md:px-8">
          <Logo to="/admin" />
          <GlassButton variant="glass" size="icon" onClick={() => setDrawerOpen(true)} aria-label="Buka menu admin" leftIcon={Menu} />
        </div>
      </header>

      {drawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90] lg:hidden">
            <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-[min(300px,86vw)] animate-fade-in">
              <AdminSidebar onNavigate={() => setDrawerOpen(false)} />
              <GlassButton
                variant="glass"
                size="icon-sm"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                leftIcon={X}
                className="absolute top-5 right-4"
              />
            </div>
          </div>,
          document.body,
        )}

      <div className="relative lg:pl-[264px]">
        <main id="main" className="mx-auto max-w-[1320px] px-4 py-7 md:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
