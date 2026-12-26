import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function CustomerLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#0B0E14]">
      {/* Ambient slate lighting for inner pages; the homepage paints its own mirrored backdrop above it. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[720px]">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_-10%,rgba(30,41,64,0.75),transparent_70%)]" />
        <div className="absolute -top-40 right-[8%] size-[520px] rounded-full bg-[#C85A32]/[0.07] blur-[120px]" />
      </div>
      <Navbar />
      <main id="main" className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
