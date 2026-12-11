import { useState } from 'react'
import { Archive, FileText, Loader2, X } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import {
  downloadBulkPortfoliosZip,
  downloadCombinedPortfoliosPdf,
} from '@/services/pdfOfficial'
import { calculatePortfolioCompletion } from '@/utils/calculations'
import type { ExamConfiguration, Institution, StudentPortfolio } from '@/types/domain'

export function BulkDownloadDialog({
  open,
  onClose,
  portfolios,
  examConfigs,
  institution,
  className,
  sectionName,
  sessionName,
}: {
  open: boolean
  onClose: () => void
  portfolios: StudentPortfolio[]
  examConfigs: ExamConfiguration[]
  institution: Institution
  className: string
  sectionName: string
  sessionName: string
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() => portfolios.map((p) => p.id))
  const [exportMode, setExportMode] = useState<'zip' | 'combined' | null>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)

  if (!open) return null

  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )

  const targetPortfolios = sorted.filter((p) => selectedIds.includes(p.id))
  const incompleteCount = targetPortfolios.filter(
    (p) => calculatePortfolioCompletion(p, examConfigs, institution).overallStatus !== 'Completed'
  ).length

  const toggleAll = () => {
    if (selectedIds.length === sorted.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(sorted.map((p) => p.id))
    }
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleZip = async () => {
    if (targetPortfolios.length === 0) return
    setExportMode('zip')
    setProgress({ done: 0, total: targetPortfolios.length })
    try {
      await downloadBulkPortfoliosZip(targetPortfolios, sessionName, (done, total) =>
        setProgress({ done, total })
      )
    } finally {
      setExportMode(null)
      setProgress(null)
    }
  }

  const handleCombined = async () => {
    if (targetPortfolios.length === 0) return
    setExportMode('combined')
    setProgress({ done: 0, total: targetPortfolios.length })
    try {
      await downloadCombinedPortfoliosPdf(
        targetPortfolios,
        className,
        sectionName,
        sessionName,
        (done, total) => setProgress({ done, total })
      )
    } finally {
      setExportMode(null)
      setProgress(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Bulk portfolio download"
    >
      <GlassCard className="w-full max-w-2xl bg-white/95 dark:bg-slate-900/95">
        <div className="flex items-start justify-between border-b border-slate-200/80 pb-4 dark:border-slate-700/80">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Bulk Portfolio Download
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Export official ten-section portfolios for Class {className}{sectionName ? `, Section ${sectionName}` : ''}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {incompleteCount > 0 && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            {incompleteCount} selected portfolio(s) are incomplete and will be exported as drafts with unfilled fields left blank.
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
            {selectedIds.length} of {sorted.length} students selected
          </span>
          <GlassButton size="sm" variant="ghost" onClick={toggleAll}>
            {selectedIds.length === sorted.length ? 'Deselect all' : 'Select all'}
          </GlassButton>
        </div>

        <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200/80 dark:border-slate-700/80">
          {sorted.map((p) => {
            const comp = calculatePortfolioCompletion(p, examConfigs, institution)
            return (
              <label
                key={p.id}
                className="flex cursor-pointer items-center justify-between border-b border-slate-100 px-3 py-2 text-sm last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => toggleOne(p.id)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="w-8 font-mono text-xs text-slate-500 tabular-nums">
                    #{p.rollNo}
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {p.studentName}
                  </span>
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {comp.overallStatus} ({comp.currentCompletionPct}%)
                </span>
              </label>
            )
          })}
        </div>

        {progress && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Generating portfolios...</span>
              <span className="tabular-nums">
                {progress.done} / {progress.total}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-indigo-600 transition-[width] duration-150"
                style={{ width: `${(progress.done / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <GlassButton variant="ghost" onClick={onClose} disabled={exportMode !== null}>
            Cancel
          </GlassButton>
          <GlassButton
            variant="secondary"
            onClick={handleCombined}
            disabled={targetPortfolios.length === 0 || exportMode !== null}
          >
            {exportMode === 'combined' ? (
              <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
            ) : (
              <FileText size={16} strokeWidth={1.5} />
            )}
            Combined PDF
          </GlassButton>
          <GlassButton
            variant="primary"
            onClick={handleZip}
            disabled={targetPortfolios.length === 0 || exportMode !== null}
          >
            {exportMode === 'zip' ? (
              <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />
            ) : (
              <Archive size={16} strokeWidth={1.5} />
            )}
            Download ZIP
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  )
}
