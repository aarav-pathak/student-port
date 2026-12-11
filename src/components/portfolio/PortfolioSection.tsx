import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronUp, Save } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'
import type { SectionStatus } from '@/types/domain'

export function PortfolioSection({
  sectionNumber,
  title,
  status,
  onSaveSection,
  children,
}: {
  sectionNumber: number
  title: string
  status: SectionStatus
  onSaveSection?: () => void
  children: ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)

  const badgeClass =
    status === 'Completed'
      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
      : status === 'In Progress'
        ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
        : status === 'Not Yet Due'
          ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
          : 'bg-slate-500/12 text-slate-700 dark:text-slate-300'

  return (
    <GlassCard
      id={`section-${sectionNumber}`}
      padding="md"
      className="scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-slate-700/70">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="flex items-center gap-2 text-left cursor-pointer lg:cursor-default"
        >
          <span className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
            {sectionNumber}. {title}
          </span>
          <span className="lg:hidden text-slate-500">
            {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <span className={cn('rounded-lg px-2 py-0.5 text-[11px] font-medium', badgeClass)}>
            {status}
          </span>
          {onSaveSection && (
            <GlassButton size="sm" variant="ghost" onClick={onSaveSection}>
              <Save size={13} strokeWidth={1.5} />
              Save
            </GlassButton>
          )}
        </div>
      </div>

      <div className={cn('pt-4', collapsed && 'hidden lg:block')}>{children}</div>
    </GlassCard>
  )
}
