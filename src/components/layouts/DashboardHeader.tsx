import { format } from 'date-fns'
import { Bell, Menu } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getInitials } from '@/lib/utils'

export function DashboardHeader({
  classNameLabel,
  sectionLabel,
  sessionLabel,
  incompleteCount,
  onOpenMobileNav,
  onOpenNotifications,
}: {
  classNameLabel?: string
  sectionLabel?: string
  sessionLabel: string
  incompleteCount: number
  onOpenMobileNav: () => void
  onOpenNotifications?: () => void
}) {
  const { user } = useAuth()
  const currentMonth = format(new Date(), 'MMMM yyyy')

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/75 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/75 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium text-slate-900 dark:text-slate-100">
            <span className="truncate">{user?.fullName ?? 'Class Teacher'}</span>
            {classNameLabel && (
              <span className="rounded-lg bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                Class {classNameLabel}{sectionLabel ? ` · Section ${sectionLabel}` : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Session {sessionLabel}</span>
            <span>·</span>
            <span>{currentMonth}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Incomplete portfolio notifications"
          className="relative inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/70 px-2.5 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 cursor-pointer"
        >
          <Bell size={15} strokeWidth={1.5} />
          {incompleteCount > 0 && (
            <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
              {incompleteCount}
            </span>
          )}
        </button>

        <div
          className="hidden h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-semibold text-white sm:flex"
          title={user?.fullName}
        >
          {getInitials(user?.fullName ?? 'CP')}
        </div>
      </div>
    </header>
  )
}
