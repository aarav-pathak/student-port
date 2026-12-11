import { cn } from '@/lib/utils'

export function LoadingSkeleton({
  rows = 3,
  className,
}: {
  rows?: number
  className?: string
}) {
  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800/70"
        />
      ))}
    </div>
  )
}
