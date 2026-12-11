import type { ReactNode } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'

export function MetricCard({
  label,
  value,
  subtext,
  tone = 'default',
  icon,
}: {
  label: string
  value: string | number
  subtext?: string
  tone?: 'default' | 'indigo' | 'emerald' | 'amber' | 'red' | 'cyan'
  icon?: ReactNode
}) {
  const dotClass =
    tone === 'indigo'
      ? 'bg-indigo-600 dark:bg-indigo-400'
      : tone === 'emerald'
        ? 'bg-emerald-600 dark:bg-emerald-400'
        : tone === 'amber'
          ? 'bg-amber-600 dark:bg-amber-400'
          : tone === 'red'
            ? 'bg-red-600 dark:bg-red-400'
            : tone === 'cyan'
              ? 'bg-cyan-600 dark:bg-cyan-400'
              : null

  return (
    <GlassCard padding="md" className="flex flex-col justify-between gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          {dotClass && <span className={cn('h-1.5 w-1.5 rounded-full', dotClass)} />}
          {label}
        </span>
        {icon && <span className="text-slate-400 dark:text-slate-500">{icon}</span>}
      </div>
      <div className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
        {value}
      </div>
      {subtext && <div className="text-xs text-slate-500 dark:text-slate-400">{subtext}</div>}
    </GlassCard>
  )
}
