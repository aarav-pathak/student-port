import { Download, Edit3, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { cn, formatClassLabel, formatDateDisplay, getInitials } from '@/lib/utils'
import { downloadIndividualPortfolioPdf } from '@/services/pdfOfficial'
import {
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
} from '@/utils/calculations'
import type { ExamConfiguration, Institution, StudentPortfolio } from '@/types/domain'

export function StudentCard({
  portfolio,
  examConfigs,
  institution,
  sessionName,
  readOnly = false,
}: {
  portfolio: StudentPortfolio
  examConfigs: ExamConfiguration[]
  institution: Institution
  sessionName: string
  readOnly?: boolean
}) {
  const completion = calculatePortfolioCompletion(portfolio, examConfigs, institution)
  const academicAvg = calculateStudentAcademicAverage(portfolio, examConfigs)

  const statusBadgeClass =
    completion.overallStatus === 'Completed'
      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
      : completion.overallStatus === 'In Progress'
        ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
        : 'bg-slate-500/12 text-slate-700 dark:text-slate-300'

  return (
    <GlassCard padding="md" className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600/12 font-heading text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {getInitials(portfolio.studentName)}
          </div>
          <div className="min-w-0">
            <Link
              to={`/teacher/students/${portfolio.id}/analytics`}
              className="block truncate font-heading text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-indigo-400"
            >
              {portfolio.studentName}
            </Link>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Roll {portfolio.rollNo} · {formatClassLabel(portfolio.className, portfolio.sectionName)}
            </div>
          </div>
        </div>

        <span className={cn('shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-medium', statusBadgeClass)}>
          {completion.overallStatus}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100/70 p-2.5 text-xs dark:bg-slate-800/60">
        <div>
          <div className="text-slate-500 dark:text-slate-400">Completion</div>
          <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {completion.currentCompletionPct}%
          </div>
        </div>
        <div>
          <div className="text-slate-500 dark:text-slate-400">Academic</div>
          <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {academicAvg !== null ? `${academicAvg.toFixed(1)}%` : '—'}
          </div>
        </div>
        <div>
          <div className="text-slate-500 dark:text-slate-400">Updated</div>
          <div className="mt-0.5 truncate font-medium text-slate-700 dark:text-slate-300 tabular-nums">
            {formatDateDisplay(portfolio.updatedAt)}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link to={`/teacher/students/${portfolio.id}/portfolio`} className="flex-1">
          <GlassButton size="sm" variant={readOnly ? 'secondary' : 'primary'} className="w-full">
            {readOnly ? <Eye size={14} strokeWidth={1.5} /> : <Edit3 size={14} strokeWidth={1.5} />}
            {readOnly ? 'View Report' : 'Edit Portfolio'}
          </GlassButton>
        </Link>
        <Link to={`/teacher/students/${portfolio.id}/analytics`}>
          <GlassButton size="sm" variant="secondary" title="View Analytics">
            <Eye size={14} strokeWidth={1.5} />
            Analytics
          </GlassButton>
        </Link>
        <GlassButton
          size="sm"
          variant="secondary"
          title="Download Official PDF"
          onClick={() => downloadIndividualPortfolioPdf(portfolio, sessionName)}
        >
          <Download size={14} strokeWidth={1.5} />
        </GlassButton>
      </div>
    </GlassCard>
  )
}
