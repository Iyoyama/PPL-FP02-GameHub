import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthContext'
import StoreProvider from './context/StoreContext'
import ToastProvider from './context/ToastContext'
import ToastViewport from './components/common/Toast'
import AppRoutes from './routes/AppRoutes'
import ScrollManager from './routes/ScrollManager'

const basename = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/'

export default function App() {
  return (
    // Synchronous navigation keeps route guards in step with auth state (e.g. logout → "/").
    <BrowserRouter basename={basename} useTransitions={false}>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <ScrollManager />
            <AppRoutes />
            <ToastViewport />
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
