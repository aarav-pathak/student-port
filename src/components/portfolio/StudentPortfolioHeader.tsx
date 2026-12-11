import { ArrowLeft, ArrowRight, Download, Eye, Save } from 'lucide-react'
import { AutosaveIndicator, type SaveStatus } from '@/components/shared/AutosaveIndicator'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { formatClassLabel, getInitials } from '@/lib/utils'
import type { PortfolioCompletionSummary, StudentPortfolio } from '@/types/domain'
import { PortfolioCompletionRing } from './PortfolioCompletionRing'

export function StudentPortfolioHeader({
  portfolio,
  sessionName,
  completion,
  saveStatus,
  saveError,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onSave,
  onPreview,
  onDownloadPdf,
}: {
  portfolio: StudentPortfolio
  sessionName: string
  completion: PortfolioCompletionSummary
  saveStatus: SaveStatus
  saveError?: string | null
  hasPrev: boolean
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
  onSave: () => void
  onPreview: () => void
  onDownloadPdf: () => void
}) {
  return (
    <GlassCard padding="md" className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 font-heading text-lg font-semibold text-white">
          {getInitials(portfolio.studentName)}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-heading text-xl font-semibold text-slate-900 dark:text-slate-100">
            {portfolio.studentName}
          </h1>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span>{formatClassLabel(portfolio.className, portfolio.sectionName)}</span>
            <span className="tabular-nums">Roll No. {portfolio.rollNo}</span>
            <span>Teacher: {portfolio.classTeacherName}</span>
            <span>Session {sessionName}</span>
          </div>
          <div className="mt-1.5">
            <AutosaveIndicator status={saveStatus} errorMessage={saveError} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="mr-2 flex items-center gap-2.5 rounded-xl bg-slate-100/80 px-3 py-1.5 dark:bg-slate-800/70">
          <PortfolioCompletionRing percentage={completion.currentCompletionPct} size={44} />
          <div className="text-xs">
            <div className="font-medium text-slate-800 dark:text-slate-200">Current</div>
            <div className="text-slate-500 dark:text-slate-400 tabular-nums">
              Annual: {completion.annualCompletionPct}%
            </div>
          </div>
        </div>

        <GlassButton size="sm" variant="secondary" onClick={onPrev} disabled={!hasPrev}>
          <ArrowLeft size={14} strokeWidth={1.5} />
          Previous
        </GlassButton>
        <GlassButton size="sm" variant="secondary" onClick={onNext} disabled={!hasNext}>
          Next
          <ArrowRight size={14} strokeWidth={1.5} />
        </GlassButton>
        <GlassButton size="sm" variant="secondary" onClick={onPreview}>
          <Eye size={14} strokeWidth={1.5} />
          Preview
        </GlassButton>
        <GlassButton size="sm" variant="secondary" onClick={onDownloadPdf}>
          <Download size={14} strokeWidth={1.5} />
          Download PDF
        </GlassButton>
        <GlassButton size="sm" variant="primary" onClick={onSave}>
          <Save size={14} strokeWidth={1.5} />
          Save Changes
        </GlassButton>
      </div>
    </GlassCard>
  )
}
