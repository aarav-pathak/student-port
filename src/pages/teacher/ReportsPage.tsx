import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Download, FileText, FolderArchive } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { BulkDownloadDialog } from '@/components/shared/BulkDownloadDialog'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import {
  downloadBlankPortfolioTemplate,
  downloadIndividualPortfolioPdf,
} from '@/services/pdfOfficial'
import {
  downloadClassSkillBehaviourReport,
  downloadCompleteClassSummaryReport,
  downloadConsolidatedAcademicReport,
  downloadIndividualAnalyticsReport,
  downloadMonthlyClassProgressReport,
} from '@/services/pdfReports'
import { OFFICIAL_MONTHS, type MonthCode } from '@/types/domain'

export function ReportsPage() {
  const { user } = useAuth()
  const [selectedStudentId, setSelectedStudentId] = useState<string>('')
  const [selectedMonth, setSelectedMonth] = useState<MonthCode>('november')
  const [bulkOpen, setBulkOpen] = useState(false)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
  })

  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
  })

  const { data: institution } = useQuery({
    queryKey: ['institution'],
    queryFn: () => dataService.getInstitution(),
  })

  const { data: session } = useQuery({
    queryKey: ['active-session'],
    queryFn: () => dataService.getActiveSession(),
  })

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={5} />
      </DashboardLayout>
    )
  }

  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )
  const targetStudent = sorted.find((p) => p.id === selectedStudentId) ?? sorted[0]
  const className = targetStudent?.className ?? '8'
  const sectionName = targetStudent?.sectionName ?? ''
  const teacherName = targetStudent?.classTeacherName ?? user?.fullName ?? 'Sulochana Tripathi'
  const sessionName = session?.name ?? '2026–27'

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/teacher/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          Back to Home
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Portfolio &amp; Class Reports
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Generate official ten-section portfolios, blank templates, and separate analytical reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => downloadBlankPortfolioTemplate(className, teacherName)}
            >
              <FileText size={15} strokeWidth={1.5} />
              Blank Portfolio Template
            </GlassButton>
            <GlassButton variant="primary" size="sm" onClick={() => setBulkOpen(true)}>
              <FolderArchive size={15} strokeWidth={1.5} />
              Bulk Download (ZIP / Combined)
            </GlassButton>
          </div>
        </div>

        {/* Individual Reports */}
        <GlassCard padding="md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-slate-700/70">
            <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
              Individual Student Reports
            </h2>
            <select
              value={targetStudent?.id ?? ''}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              aria-label="Select student for report"
              className="h-9 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {sorted.map((p) => (
                <option key={p.id} value={p.id}>
                  Roll {p.rollNo} — {p.studentName}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-700/80">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Report 1 — Official Individual Student Portfolio
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Exact ten-section reference format with checkboxes, 1–10 behaviour ratings, and blank signature lines.
              </p>
              <GlassButton
                size="sm"
                variant="primary"
                className="mt-3"
                disabled={!targetStudent}
                onClick={() =>
                  targetStudent && downloadIndividualPortfolioPdf(targetStudent, sessionName)
                }
              >
                <Download size={14} strokeWidth={1.5} />
                Download Official Portfolio
              </GlassButton>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-700/80">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Report 2 — Individual Student Analytics Summary
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Normalized academic percentages, subject comparisons, and factual summary (not the official portfolio).
              </p>
              <GlassButton
                size="sm"
                variant="secondary"
                className="mt-3"
                disabled={!targetStudent}
                onClick={() =>
                  targetStudent &&
                  downloadIndividualAnalyticsReport(targetStudent, examConfigs, sessionName)
                }
              >
                <Download size={14} strokeWidth={1.5} />
                Download Analytics Summary
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        {/* Class Reports */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <GlassCard>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
              Report 3 — Consolidated Class Academic Report
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Student-wise marks across all six subjects with normalized class averages.
            </p>
            <GlassButton
              size="sm"
              variant="secondary"
              className="mt-4"
              onClick={() =>
                downloadConsolidatedAcademicReport(
                  portfolios,
                  examConfigs,
                  className,
                  sectionName,
                  teacherName,
                  sessionName
                )
              }
            >
              <Download size={14} strokeWidth={1.5} />
              Download Academic Report
            </GlassButton>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
              Report 4 — Class Skill &amp; Behaviour Report
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Class-level skill distributions and average ratings for all seven behaviour parameters.
            </p>
            <GlassButton
              size="sm"
              variant="secondary"
              className="mt-4"
              onClick={() =>
                downloadClassSkillBehaviourReport(
                  portfolios,
                  className,
                  sectionName,
                  teacherName,
                  sessionName
                )
              }
            >
              <Download size={14} strokeWidth={1.5} />
              Download Skill &amp; Behaviour Report
            </GlassButton>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
              Report 5 — Monthly Class Progress Report
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Month-specific academic progress entries and remarks across all students.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as MonthCode)}
                className="h-8 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {OFFICIAL_MONTHS.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name}
                  </option>
                ))}
              </select>
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  downloadMonthlyClassProgressReport(
                    portfolios,
                    selectedMonth,
                    className,
                    sectionName,
                    teacherName
                  )
                }
              >
                <Download size={14} strokeWidth={1.5} />
                Download Monthly Report
              </GlassButton>
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
              Report 6 — Complete Class Summary
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Comprehensive class overview, completion rates, academic summary, and factual findings.
            </p>
            <GlassButton
              size="sm"
              variant="primary"
              className="mt-4"
              onClick={() =>
                downloadCompleteClassSummaryReport(
                  portfolios,
                  examConfigs,
                  institution,
                  className,
                  sectionName,
                  teacherName,
                  sessionName
                )
              }
            >
              <Download size={14} strokeWidth={1.5} />
              Download Complete Summary
            </GlassButton>
          </GlassCard>
        </div>
      </div>

      <BulkDownloadDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        portfolios={portfolios}
        examConfigs={examConfigs}
        institution={institution}
        className={className}
        sectionName={sectionName}
        sessionName={sessionName}
      />
    </DashboardLayout>
  )
}
