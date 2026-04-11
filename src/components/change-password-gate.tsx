import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "@/src/lib/auth-context"

export function ChangePasswordGate() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="animate-spin h-8 w-8 border-4 border-green-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />
  return <Outlet />
}
