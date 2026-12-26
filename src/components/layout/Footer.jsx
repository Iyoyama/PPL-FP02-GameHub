import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { LogoMark } from '../common/Logo'
import ConfirmDialog from '../common/ConfirmDialog'
import { useResetDemoData } from '../../hooks/useLocalStorage'

export default function Footer() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const resetDemoData = useResetDemoData()

  return (
    <footer className="relative z-10 w-full rounded-none border-t border-white/10 bg-[#090C11]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-5 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-[60px]">
        <div className="flex flex-wrap items-center gap-3">
          <LogoMark size={26} />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-white">GameHub</span>
          <span aria-hidden className="h-4 w-px bg-white/20" />
          <span className="text-[13px] text-white/45">Digital Game Store</span>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="ml-1 inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium text-white/45 ring-1 ring-white/10 transition hover:bg-white/[0.05] hover:text-white/80"
          >
            <RotateCcw className="size-3.5" />
            Reset Demo Data
          </button>
        </div>
        <p className="text-[13px] text-white/45">
          Temukan game. Mulai petualangan. <span className="text-white/65">© 2026 GameHub</span>
        </p>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={resetDemoData}
        tone="neutral"
        title="Reset data demo?"
        description="Semua perubahan (akun baru, keranjang, transaksi, ulasan, dan perubahan admin) akan dihapus dan data contoh dipulihkan. Sesi login juga akan berakhir."
        confirmLabel="Reset sekarang"
      />
    </footer>
  )
}
