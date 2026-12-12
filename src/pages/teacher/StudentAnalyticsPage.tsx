import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileCheck2,
  FileEdit,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { StudentAnalyticsChart } from '@/components/charts/StudentAnalyticsChart'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { PortfolioCompletionRing } from '@/components/portfolio/PortfolioCompletionRing'
import { MetricCard } from '@/components/students/MetricCard'
import { ErrorState } from '@/components/ui/ErrorState'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { findPortfolioRouteIndex, formatClassLabel, getInitials } from '@/lib/utils'
import { dataService } from '@/services/dataService'
import { downloadIndividualPortfolioPdf } from '@/services/pdfOfficial'
import {
  OFFICIAL_EXAMS,
  OFFICIAL_MONTHS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type SubjectCode,
} from '@/types/domain'
import {
  calculateBehaviourAverage,
  calculateExamPercentage,
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
  calculateSubjectPercentage,
  getSkillCounts,
} from '@/utils/calculations'
import { generateStudentSummary } from '@/utils/summaries'

export function StudentAnalyticsPage() {
  const { studentId } = useParams<{ studentId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [copiedSummary, setCopiedSummary] = useState(false)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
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

  const sortedPortfolios = useMemo(
    () =>
      [...portfolios].sort((a, b) =>
        a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
      ),
    [portfolios]
  )

  const currentIndex = findPortfolioRouteIndex(sortedPortfolios, studentId)
  const student = currentIndex >= 0 ? sortedPortfolios[currentIndex] : null

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  if (!student) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Student not found"
          message="You may not have authorization for this class, or the student record does not exist."
        />
      </DashboardLayout>
    )
  }

  const sessionName = session?.name ?? '2026–27'
  const completion = calculatePortfolioCompletion(student, examConfigs, institution)
  const academicAvg = calculateStudentAcademicAverage(student, examConfigs)
  const behaviourAvg = calculateBehaviourAverage(student)
  const skillCounts = getSkillCounts(student)
  const subjectRankings = OFFICIAL_SUBJECTS.map((s) => ({
    name: s.name,
    ...calculateSubjectPercentage(student, s.code as SubjectCode, examConfigs),
  }))
    .filter((s) => s.percentage !== null)
    .sort((a, b) => b.percentage! - a.percentage!)
  const latestExam = [...OFFICIAL_EXAMS]
    .reverse()
    .map((e) => ({ name: e.name, ...calculateExamPercentage(student, e.code as ExamCode, examConfigs) }))
    .find((e) => e.percentage !== null)
  const summaryLines = generateStudentSummary(student, examConfigs)

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Top bar: Back on left, Open Report Board in upper-right corner */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/teacher/dashboard"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
            Overview
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <GlassButton
              variant="secondary"
              size="md"
              onClick={() => downloadIndividualPortfolioPdf(student, sessionName)}
            >
              <Download size={15} strokeWidth={1.5} />
              Download PDF
            </GlassButton>
            <Link to={`/teacher/students/${student.id}/portfolio`}>
              <GlassButton variant="primary" size="md">
                <FileEdit size={15} strokeWidth={1.5} />
                {user?.role === 'administrator' ? 'View Report Board' : 'Open Report Board'}
              </GlassButton>
            </Link>
          </div>
        </div>

        {/* Clean Student Header Card */}
        <GlassCard padding="md" className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-heading text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
              {getInitials(student.studentName)}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-heading text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">
                {student.studentName}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">Roll No. {student.rollNo}</span>
                <span>{formatClassLabel(student.className, student.sectionName)}</span>
                <span>{sessionName}</span>
                <span>Parent: {student.parentName || '—'}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 rounded-xl bg-slate-100/80 px-3 py-1.5 dark:bg-slate-800/70">
            <PortfolioCompletionRing percentage={completion.currentCompletionPct} size={40} />
            <div className="hidden sm:block text-xs">
              <div className="font-medium text-slate-800 dark:text-slate-200">
                {completion.overallStatus}
              </div>
              <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                Annual: {completion.annualCompletionPct}%
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Key Performance Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <MetricCard
            label="Academic Average"
            value={academicAvg !== null ? `${academicAvg.toFixed(1)}%` : '—'}
          />
          <MetricCard
            label="Latest Exam"
            value={
              latestExam?.percentage !== null && latestExam?.percentage !== undefined
                ? `${latestExam.percentage.toFixed(1)}%`
                : '—'
            }
            subtext={latestExam?.name}
          />
          <MetricCard
            label="Best Subject"
            value={subjectRankings[0]?.name ?? '—'}
            subtext={
              subjectRankings[0]?.percentage !== null && subjectRankings[0]?.percentage !== undefined
                ? `${subjectRankings[0].percentage.toFixed(1)}%`
                : undefined
            }
          />
          <MetricCard
            label="Needs Support"
            value={subjectRankings.at(-1)?.name ?? '—'}
            subtext={
              subjectRankings.at(-1)?.percentage !== null && subjectRankings.at(-1)?.percentage !== undefined
                ? `${subjectRankings.at(-1)!.percentage!.toFixed(1)}%`
                : undefined
            }
          />
          <MetricCard
            label="Behaviour Avg"
            value={behaviourAvg.average !== null ? `${behaviourAvg.average.toFixed(1)}/10` : '—'}
            subtext={`${behaviourAvg.completedCount}/7 rated`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="Skills: Excellent" value={skillCounts.Excellent} />
          <MetricCard label="Skills: Good" value={skillCounts.Good} />
          <MetricCard
            label="Skills: Needs Improvement"
            value={skillCounts['Needs Improvement']}
          />
          <MetricCard
            label="Monthly Records"
            value={`${completion.monthlyCompletedCount}/${completion.monthlyExpectedCount}`}
            subtext="Due months completed"
          />
        </div>

        {/* Histograms */}
        <StudentAnalyticsChart portfolio={student} examConfigs={examConfigs} />

        {/* Summary & Monthly Timeline */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <GlassCard>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                <FileCheck2 size={15} strokeWidth={1.5} className="text-indigo-600 dark:text-indigo-400" />
                Factual Student Summary
              </h2>
              <GlassButton
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard?.writeText(summaryLines.join('\n'))
                  setCopiedSummary(true)
                  setTimeout(() => setCopiedSummary(false), 2000)
                }}
              >
                <Copy size={13} strokeWidth={1.5} />
                {copiedSummary ? 'Copied' : 'Copy'}
              </GlassButton>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {summaryLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard>
            <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
              Monthly Development Timeline (April – March)
            </h2>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {OFFICIAL_MONTHS.map((m) => {
                const entry = student.monthlyProgress.find((p) => p.monthCode === m.code)
                const hasContent = Boolean(
                  entry && (entry.academicProgress.trim() || entry.remarks.trim())
                )
                return (
                  <div
                    key={m.code}
                    className="rounded-lg border border-slate-200/70 bg-white/60 px-3 py-2 text-xs dark:border-slate-700/70 dark:bg-slate-900/50"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{m.name}</div>
                    <div className="mt-0.5 text-slate-600 dark:text-slate-400">
                      {hasContent ? entry?.academicProgress || entry?.remarks : 'No record entered'}
                    </div>
                  </div>
                )
              })}
            </div>
          </GlassCard>
        </div>

        {/* Bottom-Center Previous / Next Student Navigation */}
        <div className="flex justify-center pt-2">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900/95">
            <GlassButton
              size="sm"
              variant="ghost"
              disabled={currentIndex <= 0}
              onClick={() =>
                navigate(`/teacher/students/${sortedPortfolios[currentIndex - 1].id}/analytics`)
              }
            >
              <ChevronLeft size={15} strokeWidth={1.5} />
              Prev
            </GlassButton>
            <span className="px-1 text-xs font-medium text-slate-500 tabular-nums">
              {currentIndex + 1} / {sortedPortfolios.length}
            </span>
            <GlassButton
              size="sm"
              variant="ghost"
              disabled={currentIndex >= sortedPortfolios.length - 1}
              onClick={() =>
                navigate(`/teacher/students/${sortedPortfolios[currentIndex + 1].id}/analytics`)
              }
            >
              Next
              <ChevronRight size={15} strokeWidth={1.5} />
            </GlassButton>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
