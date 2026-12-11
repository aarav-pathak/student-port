import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { GradientBackground } from '@/components/ui/GradientBackground'

export function UnauthorizedPage() {
  return (
    <GradientBackground>
      <div className="flex min-h-screen items-center justify-center p-4">
        <GlassCard padding="lg" className="w-full max-w-md text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/12 text-red-600 dark:text-red-400">
            <ShieldAlert size={22} strokeWidth={1.5} />
          </div>
          <h1 className="font-heading text-xl font-semibold text-slate-900 dark:text-slate-100">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            You do not have permission to access this route or class record.
          </p>
          <div className="mt-5 flex justify-center">
            <Link to="/">
              <GlassButton variant="primary">Return to Dashboard</GlassButton>
            </Link>
          </div>
        </GlassCard>
      </div>
    </GradientBackground>
  )
}
