import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  FolderArchive,
  LogOut,
  Search,
  Settings,
  UserPlus,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { PortfolioCompletionRing } from '@/components/portfolio/PortfolioCompletionRing'
import { BulkDownloadDialog } from '@/components/shared/BulkDownloadDialog'
import { MetricCard } from '@/components/students/MetricCard'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { cn, getInitials } from '@/lib/utils'
import { dataService } from '@/services/dataService'
import { downloadBlankPortfolioTemplate, downloadIndividualPortfolioPdf } from '@/services/pdfOfficial'
import {
  calculateClassAnalytics,
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
} from '@/utils/calculations'

export function TeacherDashboardPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [bulkOpen, setBulkOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'Completed' | 'In Progress' | 'Not Started'>('all')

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

  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments', user?.id],
    queryFn: () => dataService.getAssignments(user?.id),
    enabled: Boolean(user),
  })

  const primaryAssignment = assignments[0]
  const className = primaryAssignment?.className ?? '8'
  const sectionName = primaryAssignment?.sectionName ?? ''
  const sessionName = session?.name ?? '2026–27'

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...portfolios]
      .sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))
      .filter((p) => {
        if (q) {
          const matchName = p.studentName.toLowerCase().includes(q)
          const matchRoll = p.rollNo.toLowerCase().includes(q)
          if (!matchName && !matchRoll) return false
        }
        if (statusFilter !== 'all' && institution) {
          const st = calculatePortfolioCompletion(p, examConfigs, institution).overallStatus
          if (st !== statusFilter) return false
        }
        return true
      })
  }, [portfolios, search, statusFilter, examConfigs, institution])

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center text-sm text-slate-500">Loading class overview...</div>
      </DashboardLayout>
    )
  }

  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution)
  const subjectChartData = analytics.subjectStats
    .filter((s) => s.average !== null)
    .map((s) => {
      const val = Math.round(s.average!)
      return {
        name: s.subject.name.replace('Mathematics', 'Math').replace('Computer', 'Comp'),
        average: val,
        label: `${val}%`,
      }
    })
  const strongestSubject = Math.max(...subjectChartData.map((subject) => subject.average), 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Class {className}
            </h1>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Overview and student directory · {user?.fullName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => downloadBlankPortfolioTemplate(className, user?.fullName)}
            >
              <FileText size={14} strokeWidth={1.5} />
              Blank Template
            </GlassButton>
            <GlassButton variant="secondary" size="sm" onClick={() => setBulkOpen(true)}>
              <FolderArchive size={14} strokeWidth={1.5} />
              Download All
            </GlassButton>
            <Link to="/teacher/reports">
              <GlassButton variant="secondary" size="sm">
                Reports
              </GlassButton>
            </Link>
            <Link to="/teacher/class-analytics">
              <GlassButton variant="secondary" size="sm">
                Graphs
              </GlassButton>
            </Link>
            {user?.role !== 'administrator' && (
              <Link to="/teacher/students/new">
                <GlassButton variant="primary" size="sm">
                  <UserPlus size={14} strokeWidth={1.5} />
                  Add Student
                </GlassButton>
              </Link>
            )}
          </div>
        </div>

        <GlassCard padding="md" className="lime-highlight completion-highlight flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#526142] dark:text-[#c1d3a3]">
              <span className="completion-check"><Check size={15} strokeWidth={2.4} /></span>
              Class portfolio completion
            </div>
            <div className="completion-count">
              {analytics.completedCount} <small>of {analytics.totalStudents} students</small>
            </div>
            <p className="mt-1 text-xs text-[#526142] dark:text-[#c1d3a3]">
              {analytics.inProgressCount} in progress · current period
            </p>
          </div>
          <PortfolioCompletionRing percentage={analytics.classCompletionPct} size={64} />
        </GlassCard>

        {/* Total Class Performance */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <MetricCard label="Total Students" value={analytics.totalStudents} />
          <MetricCard
            label="Completed Portfolios"
            value={analytics.completedCount}
            subtext={`${analytics.inProgressCount} in progress`}
          />
          <MetricCard
            label="Class Academic Avg"
            value={
              analytics.classAcademicAverage !== null
                ? `${analytics.classAcademicAverage.toFixed(1)}%`
                : '—'
            }
            subtext="Normalized across exams"
          />
          <MetricCard
            label="Needs Support"
            value={analytics.studentsRequiringSupport.length}
            subtext={`Below ${institution.academicSupportThresholdPct}%`}
          />
        </div>

        {/* Subject Performance Chart */}
        <GlassCard padding="md" className="class-histogram">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
              Subject-wise Class Performance (%)
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {analytics.totalStudents} students
            </span>
          </div>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 5" vertical={false} stroke="rgba(64,82,44,0.12)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#77806e' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#77806e' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="average" radius={[6, 6, 0, 0]}>
                  {subjectChartData.map((subject) => <Cell key={subject.name} fill={subject.average === strongestSubject ? '#83bd28' : '#c8e48e'} />)}
                  <LabelList
                    dataKey="label"
                    position="insideTop"
                    fill="#35451f"
                    fontSize={11}
                    fontWeight={600}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Linear Vertical Student List */}
        <GlassCard padding="none" className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
                All Students
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a student to open their individual dashboard and report board
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search
                  size={15}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or roll no."
                  aria-label="Search students"
                  className="h-9 w-56 rounded-lg border border-slate-200/90 bg-white/90 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | 'Completed' | 'In Progress' | 'Not Started'
                  )
                }
                aria-label="Filter by status"
                className="h-9 rounded-lg border border-slate-200/90 bg-white/90 px-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">All statuses</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Not Started">Not Started</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {filteredStudents.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No matching students found.
              </div>
            ) : (
              filteredStudents.map((student) => {
                const comp = calculatePortfolioCompletion(student, examConfigs, institution)
                const avg = calculateStudentAcademicAverage(student, examConfigs)
                const isComplete = comp.overallStatus === 'Completed'

                return (
                  <Link
                    key={student.id}
                    to={`/teacher/students/${student.id}/analytics`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-8 shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                        #{student.rollNo}
                      </span>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-heading text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {getInitials(student.studentName)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {student.studentName}
                        </div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                          Parent: {student.parentName || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="hidden text-right sm:block">
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                          {avg !== null ? `${avg.toFixed(1)}%` : '—'}
                        </div>
                        <div className="text-[11px] text-slate-500">Academic</div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                          {comp.currentCompletionPct}%
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                          {isComplete ? <CheckCircle2 size={13} className="text-lime-700 dark:text-lime-400" /> : <span className={cn('h-1.5 w-1.5 rounded-full', comp.overallStatus === 'In Progress' ? 'bg-amber-500' : 'bg-slate-400')} />}
                          {comp.overallStatus}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          downloadIndividualPortfolioPdf(student, sessionName)
                        }}
                        aria-label={`Download PDF for ${student.studentName}`}
                        title="Download Individual Report PDF"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white/80 text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                      >
                        <Download size={14} strokeWidth={1.5} />
                      </button>

                      <ChevronRight size={16} strokeWidth={1.5} className="text-slate-400" />
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </GlassCard>
        {/* Bottom-left Settings (static, only on main overview page) */}
        <div className="pt-2">
          {settingsOpen && (
            <GlassCard padding="md" className="mb-3 max-w-sm">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {user?.fullName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Class {className}{sectionName ? ` · Section ${sectionName}` : ''} · {sessionName}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <ThemeToggle />
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await signOut()
                    navigate('/login')
                  }}
                >
                  <LogOut size={14} strokeWidth={1.5} />
                  Logout
                </GlassButton>
              </div>
              {user?.role === 'superadministrator' && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  <Link to="/teacher/academic-progress">
                    <GlassButton size="sm" variant="ghost">Bulk Marks</GlassButton>
                  </Link>
                  <Link to="/admin/teachers">
                    <GlassButton size="sm" variant="ghost">Profiles</GlassButton>
                  </Link>
                  <Link to="/admin/settings">
                    <GlassButton size="sm" variant="ghost">Super Admin Settings</GlassButton>
                  </Link>
                </div>
              )}
            </GlassCard>
          )}

          <GlassButton
            size="sm"
            variant="secondary"
            onClick={() => setSettingsOpen((o) => !o)}
          >
            <Settings size={15} strokeWidth={1.5} />
            Settings
          </GlassButton>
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
