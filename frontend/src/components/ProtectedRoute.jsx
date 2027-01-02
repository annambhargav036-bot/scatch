
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute() {
  const { user, loading } = useAuth()

  // Wait until authentication check is completed.
  if (loading) {
    return <h2 style={{ textAlign: 'center', marginTop: '100px' }}>
      Checking authentication...
    </h2>
  }

  // Redirect unauthenticated users to login.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
