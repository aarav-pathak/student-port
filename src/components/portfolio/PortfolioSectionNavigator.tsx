import { GlassCard } from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'
import { OFFICIAL_SECTIONS, type SectionStatus } from '@/types/domain'

export function PortfolioSectionNavigator({
  sectionStatuses,
  activeSection,
  onSelectSection,
}: {
  sectionStatuses: Record<number, SectionStatus>
  activeSection: number
  onSelectSection: (sectionNumber: number) => void
}) {
  return (
    <GlassCard padding="sm" className="sticky top-20 hidden lg:block">
      <div className="mb-2 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        Portfolio Sections (1–10)
      </div>
      <nav className="space-y-1" aria-label="Portfolio sections">
        {OFFICIAL_SECTIONS.map((sec) => {
          const status = sectionStatuses[sec.number] ?? 'Not Started'
          const active = activeSection === sec.number
          const dotClass =
            status === 'Completed'
              ? 'bg-emerald-500'
              : status === 'In Progress'
                ? 'bg-amber-500'
                : status === 'Not Yet Due'
                  ? 'bg-cyan-500'
                  : 'bg-slate-300 dark:bg-slate-600'

          return (
            <button
              key={sec.number}
              type="button"
              onClick={() => onSelectSection(sec.number)}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-100'
              )}
            >
              <span className="truncate">
                {sec.number}. {sec.shortTitle}
              </span>
              <span className={cn('h-2 w-2 shrink-0 rounded-full', dotClass)} title={status} />
            </button>
          )
        })}
      </nav>
    </GlassCard>
  )
}
