import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import type { UserRole } from '@/types/domain'

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode
  allowedRoles: UserRole[]
}) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <LoadingSkeleton rows={5} />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}
