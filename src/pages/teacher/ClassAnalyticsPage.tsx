import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ClassAnalyticsChart } from '@/components/charts/ClassAnalyticsChart'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { MetricCard } from '@/components/students/MetricCard'
import { StudentPerformanceMatrix } from '@/components/students/StudentPerformanceMatrix'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { OFFICIAL_MONTHS } from '@/types/domain'
import { calculateClassAnalytics, isMonthDue } from '@/utils/calculations'
import { generateClassSummary } from '@/utils/summaries'

export function ClassAnalyticsPage() {
  const { user } = useAuth()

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

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution)
  const summaryLines = generateClassSummary(portfolios, examConfigs, institution)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <Link
            to="/teacher/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            Back to Home
          </Link>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Class-Wise Analytics
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Consolidated academic, skill, behaviour, and monthly completion insights.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <MetricCard label="Total Students" value={analytics.totalStudents} />
          <MetricCard label="Completed" value={analytics.completedCount} tone="emerald" />
          <MetricCard label="Incomplete" value={analytics.incompleteCount} tone="amber" />
          <MetricCard
            label="Class Avg"
            value={
              analytics.classAcademicAverage !== null
                ? `${analytics.classAcademicAverage.toFixed(1)}%`
                : '—'
            }
            tone="indigo"
          />
          <MetricCard
            label="Skills Assessed"
            value={`${analytics.skillAssessmentsCompleted}/${analytics.totalStudents}`}
          />
          <MetricCard
            label="Behaviour Assessed"
            value={`${analytics.behaviourAssessmentsCompleted}/${analytics.totalStudents}`}
          />
        </div>

        <ClassAnalyticsChart
          portfolios={portfolios}
          examConfigs={examConfigs}
          institution={institution}
        />

        {/* Examination-wise & Factual Summary */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <GlassCard>
            <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
              Examination-wise Averages &amp; Completion
            </h3>
            <div className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-800">
              {analytics.examStats.map((e) => (
                <div key={e.exam.code} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {e.exam.name}
                  </span>
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <span className="text-slate-500">
                      {e.completedStudents}/{analytics.totalStudents} complete
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {e.average !== null ? `${e.average.toFixed(1)}%` : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
              Factual Class Summary
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {summaryLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </GlassCard>
        </div>

        {/* Monthly Portfolio Completion */}
        <GlassCard>
          <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
            Month-wise Portfolio Completion (April – March, excluding June)
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {OFFICIAL_MONTHS.map((m) => {
              const due = isMonthDue(m.code)
              const done = portfolios.filter((p) => {
                const rec = p.monthlyProgress.find((item) => item.monthCode === m.code)
                return Boolean(rec && (rec.academicProgress.trim() || rec.remarks.trim()))
              }).length
              return (
                <div
                  key={m.code}
                  className="rounded-xl border border-slate-200/80 bg-white/70 p-3 text-xs dark:border-slate-700/80 dark:bg-slate-900/60"
                >
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{m.name}</div>
                  <div className="mt-1 text-base font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                    {done}/{portfolios.length}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {due ? 'Due period' : 'Upcoming'}
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>

        <StudentPerformanceMatrix
          portfolios={portfolios}
          examConfigs={examConfigs}
          institution={institution}
        />
      </div>
    </DashboardLayout>
  )
}
