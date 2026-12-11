import { AlertTriangle } from 'lucide-react'
import { GlassButton } from './GlassButton'
import { GlassCard } from './GlassCard'

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <GlassCard className="border-red-500/20 bg-red-50/50 dark:bg-red-950/20">
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-900 dark:text-red-200">{title}</h3>
          <p className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p>
          {onRetry && (
            <GlassButton size="sm" variant="secondary" className="mt-3" onClick={onRetry}>
              Retry
            </GlassButton>
          )}
        </div>
      </div>
    </GlassCard>
  )
}
