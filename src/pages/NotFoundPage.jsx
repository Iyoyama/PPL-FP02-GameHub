import { Compass } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import GlassButton from '../components/common/GlassButton'
import { CONTAINER } from '../utils/layout'

export default function NotFoundPage({ title = 'Halaman tidak ditemukan', description, icon = Compass, action }) {
  return (
    <div className={`${CONTAINER} py-16`}>
      <EmptyState
        icon={icon}
        title={title}
        description={description ?? 'Sepertinya kamu tersesat di dunia yang belum dipetakan. Kembali ke beranda untuk melanjutkan petualangan.'}
      >
        {action ?? (
          <>
            <GlassButton to="/" variant="primary">
              Kembali ke beranda
            </GlassButton>
            <GlassButton to="/catalog" variant="glass">
              Buka katalog
            </GlassButton>
          </>
        )}
      </EmptyState>
    </div>
  )
}
