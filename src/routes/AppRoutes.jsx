import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import CustomerLayout from '../components/layout/CustomerLayout'
import LoadingState from '../components/common/LoadingState'
import GlassButton from '../components/common/GlassButton'
import { useAuth } from '../context/AuthContext'
import HomePage from '../pages/customer/HomePage'
import CatalogPage from '../pages/customer/CatalogPage'
import GameDetailPage from '../pages/customer/GameDetailPage'
import LoginPage from '../pages/customer/LoginPage'
import RegisterPage from '../pages/customer/RegisterPage'
import ProfilePage from '../pages/customer/ProfilePage'
import CartPage from '../pages/customer/CartPage'
import CheckoutPage from '../pages/customer/CheckoutPage'
import PaymentPage from '../pages/customer/PaymentPage'
import TransactionHistoryPage from '../pages/customer/TransactionHistoryPage'
import LibraryPage from '../pages/customer/LibraryPage'
import NotFoundPage from '../pages/NotFoundPage'

// Admin bundle (incl. Recharts) loads only for administrators.
const AdminLayout = lazy(() => import('../components/layout/AdminLayout'))
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'))
const GameManagementPage = lazy(() => import('../pages/admin/GameManagementPage'))
const CategoryManagementPage = lazy(() => import('../pages/admin/CategoryManagementPage'))
const UserManagementPage = lazy(() => import('../pages/admin/UserManagementPage'))
const TransactionManagementPage = lazy(() => import('../pages/admin/TransactionManagementPage'))
const ReviewModerationPage = lazy(() => import('../pages/admin/ReviewModerationPage'))

function destinationFor(user, from) {
  if (user.role === 'Administrator') return from?.startsWith('/admin') ? from : '/admin'
  return from && !from.startsWith('/admin') ? from : '/'
}

/** Login/Register are only for signed-out visitors. */
function GuestRoute() {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (currentUser) return <Navigate to={destinationFor(currentUser, location.state?.from)} replace />
  return <Outlet />
}

/** Customer-only pages. Set allowAdmin for pages any signed-in role may use. */
function ProtectedCustomerRoute({ allowAdmin = false }) {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (currentUser.role !== 'Customer' && !allowAdmin) {
    return (
      <NotFoundPage
        icon={ShieldAlert}
        title="Halaman khusus customer"
        description="Keranjang, pembayaran, riwayat transaksi, dan Library hanya tersedia untuk akun Customer."
        action={
          <GlassButton to="/admin" variant="primary">
            Ke Admin Panel
          </GlassButton>
        }
      />
    )
  }
  return <Outlet />
}

/** BR-10: only Administrators may access /admin. */
function ProtectedAdminRoute() {
  const { currentUser } = useAuth()
  const location = useLocation()
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (currentUser.role !== 'Administrator') return <Navigate to="/akses-ditolak" replace />
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-[#0B0E14]">
          <LoadingState label="Memuat panel admin…" />
        </div>
      }
    >
      <Outlet />
    </Suspense>
  )
}

function AdminPage({ children }) {
  return <Suspense fallback={<LoadingState label="Memuat halaman…" />}>{children}</Suspense>
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="games/:gameId" element={<GameDetailPage />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedCustomerRoute />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="payment" element={<PaymentPage />} />
          <Route path="transactions" element={<TransactionHistoryPage />} />
          <Route path="library" element={<LibraryPage />} />
        </Route>

        <Route element={<ProtectedCustomerRoute allowAdmin />}>
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route
          path="akses-ditolak"
          element={
            <NotFoundPage
              icon={ShieldAlert}
              title="Akses ditolak"
              description="Halaman admin hanya dapat diakses oleh akun Administrator."
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="admin" element={<ProtectedAdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminPage><AdminDashboardPage /></AdminPage>} />
          <Route path="games" element={<AdminPage><GameManagementPage /></AdminPage>} />
          <Route path="categories" element={<AdminPage><CategoryManagementPage /></AdminPage>} />
          <Route path="users" element={<AdminPage><UserManagementPage /></AdminPage>} />
          <Route path="transactions" element={<AdminPage><TransactionManagementPage /></AdminPage>} />
          <Route path="reviews" element={<AdminPage><ReviewModerationPage /></AdminPage>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
