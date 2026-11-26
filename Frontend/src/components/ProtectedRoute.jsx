import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { LoadingState } from './ui/StateFeedback'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--color-bg)',
        }}
      >
        <LoadingState
          title="Verifying session..."
          description="Restoring your EV Planner workspace."
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
