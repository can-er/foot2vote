import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/src/lib/auth-context"

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
      <div className="animate-spin h-8 w-8 border-4 border-green-500 border-t-transparent rounded-full" />
    </div>
  )
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) return <Loader />
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />

  // Force password change before anything else
  if (user?.mustChangePassword && location.pathname !== "/auth/change-password") {
    return <Navigate to="/auth/change-password" replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) return <Loader />
  if (isAuthenticated) {
    if (user?.mustChangePassword) {
      return <Navigate to="/auth/change-password" replace />
    }
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}
