import { HashRouter } from 'react-router-dom'
import AuthProvider from './context/AuthContext'
import StoreProvider from './context/StoreContext'
import ToastProvider from './context/ToastContext'
import ToastViewport from './components/common/Toast'
import AppRoutes from './routes/AppRoutes'
import ScrollManager from './routes/ScrollManager'

export default function App() {
  return (
    // Synchronous navigation keeps route guards in step with auth state (e.g. logout → "/").
    <HashRouter useTransitions={false}>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <ScrollManager />
            <AppRoutes />
            <ToastViewport />
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  )
}
