import { useEffect } from 'react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { store } from '@/app/store'
import { LanguageProvider } from '@/context/LanguageContext'
import AppRoutes from '@/routes/AppRoutes'
import ErrorBoundary from '@/components/common/ErrorBoundary'
import { getProfileApi } from '@/api/userApi'
import { onUnauthorized, onSessionExpired } from '@/api/authEvents'
import { setCredentials, finishInitializing, logout } from '@/features/auth/authSlice'
import env from '@/config/env'
import { toast } from 'react-toastify'

const PUBLIC_PATHS = ['/login', '/signup', '/forgot-password']

function AuthBootstrap() {
  const dispatch = useDispatch()
  const location = useLocation()

  const isPublicPath = PUBLIC_PATHS.includes(location.pathname)

  useEffect(() => {
    // Skip profile fetch for public paths (landing, login, signup, forgot-password)
    if (isPublicPath) {
      dispatch(finishInitializing())
      return
    }

    let isMounted = true

    getProfileApi()
      .then(({ data }) => {
        if (isMounted) dispatch(setCredentials({ user: data.farmer }))
      })
      .catch(() => {
        if (isMounted) dispatch(finishInitializing())
      })

    return () => {
      isMounted = false
    }
  }, [dispatch, isPublicPath])

  // A 401 anywhere in the app (expired token, cleared cookie, etc.) means
  // the session is gone — log out locally so ProtectedRoute sends the user
  // to /login instead of leaving them on a page with silently failing calls.
  useEffect(() => onUnauthorized(() => dispatch(logout())), [dispatch])

  return null
}

function SessionExpiryHandler() {
  const navigate = useNavigate()

  useEffect(() => {
    const unsubscribe = onSessionExpired(() => {
      toast.error('Your session has expired. Please login again.')
      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 3000)
    })
    return unsubscribe
  }, [navigate])

  return null
}

/**
 * Holds route rendering until the cookie-based session check
 * (AuthBootstrap) resolves, so route guards never redirect based on the
 * default logged-out state before we actually know if the user is signed in.
 */
function AppShell() {
  const isInitializing = useSelector((state) => state.auth.isInitializing)

  if (isInitializing) {
    return (
      <div style={{ display: 'flex', minHeight: '100svh', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            width: '2.5rem',
            height: '2.5rem',
            borderRadius: '50%',
            border: '3px solid rgba(76, 175, 80, 0.25)',
            borderTopColor: '#4caf50',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
      </div>
    )
  }

  return <AppRoutes />
}

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <GoogleOAuthProvider clientId={env.googleClientId}>
          <HelmetProvider>
            <LanguageProvider>
              <BrowserRouter>
                <AuthBootstrap />
                <SessionExpiryHandler />
                <AppShell />
              </BrowserRouter>
            </LanguageProvider>
          </HelmetProvider>
        </GoogleOAuthProvider>
      </Provider>
    </ErrorBoundary>
  )
}

export default App
