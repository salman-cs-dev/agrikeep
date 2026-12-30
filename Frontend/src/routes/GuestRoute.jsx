import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

/**
 * Guards routes meant only for signed-out visitors (get started, login,
 * signup, forgot password) — an authenticated user is sent to /home instead.
 */
export default function GuestRoute() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)

  if (isAuthenticated) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}
