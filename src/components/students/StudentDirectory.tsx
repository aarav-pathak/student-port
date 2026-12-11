import { useMemo, useState } from 'react'
import { Download, LayoutGrid, List, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { formatClassLabel, formatDateDisplay, getInitials } from '@/lib/utils'
import { downloadIndividualPortfolioPdf } from '@/services/pdfOfficial'
import {
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
} from '@/utils/calculations'
import type { ExamConfiguration, Institution, StudentPortfolio } from '@/types/domain'
import { StudentCard } from './StudentCard'

type SortField = 'roll' | 'name' | 'updated'
type StatusFilter = 'all' | 'Completed' | 'In Progress' | 'Not Started' | 'incomplete'

export function StudentDirectory({
  portfolios,
  examConfigs,
  institution,
  sessionName,
  readOnly = false,
  initialStatusFilter = 'all',
}: {
  portfolios: StudentPortfolio[]
  examConfigs: ExamConfiguration[]
  institution: Institution
  sessionName: string
  readOnly?: boolean
  initialStatusFilter?: StatusFilter
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatusFilter)
  const [sectionFilter, setSectionFilter] = useState('all')
  const [sortBy, setSortBy] = useState<SortField>('roll')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [page, setPage] = useState(1)
  const pageSize = 12

  const sections = useMemo(() => {
    const unique = new Set(portfolios.map((p) => formatClassLabel(p.className, p.sectionName)))
    return Array.from(unique)
  }, [portfolios])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = portfolios.filter((p) => {
      if (q) {
        const matchesName = p.studentName.toLowerCase().includes(q)
        const matchesRoll = p.rollNo.toLowerCase().includes(q)
        if (!matchesName && !matchesRoll) return false
      }
      if (sectionFilter !== 'all' && formatClassLabel(p.className, p.sectionName) !== sectionFilter) {
        return false
      }
      if (statusFilter !== 'all') {
        const status = calculatePortfolioCompletion(p, examConfigs, institution).overallStatus
        if (statusFilter === 'incomplete' && status === 'Completed') return false
        if (statusFilter !== 'incomplete' && status !== statusFilter) return false
      }
      return true
    })

    return list.sort((a, b) => {
      if (sortBy === 'name') return a.studentName.localeCompare(b.studentName)
      if (sortBy === 'updated') return b.updatedAt.localeCompare(a.updatedAt)
      return a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
    })
  }, [portfolios, search, sectionFilter, statusFilter, sortBy, examConfigs, institution])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div className="space-y-4">
      <GlassCard padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={16}
            strokeWidth={1.5}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by student name or roll no."
            aria-label="Search students"
            className="h-9 w-full rounded-xl border border-slate-200/80 bg-white/80 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter)
              setPage(1)
            }}
            aria-label="Filter by portfolio status"
            className="h-9 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
            <option value="Not Started">Not Started</option>
            <option value="incomplete">Incomplete Only</option>
          </select>

          {sections.length > 1 && (
            <select
              value={sectionFilter}
              onChange={(e) => {
                setSectionFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by class and section"
              className="h-9 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200"
            >
              <option value="all">All Classes</option>
              {sections.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortField)}
            aria-label="Sort students"
            className="h-9 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-xs font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200"
          >
            <option value="roll">Sort: Roll No.</option>
            <option value="name">Sort: Name</option>
            <option value="updated">Sort: Last Updated</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/70 p-0.5 dark:border-slate-700/80 dark:bg-slate-900/70">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Card view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <List size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </GlassCard>

      {paged.length === 0 ? (
        <EmptyState
          title="No matching students"
          description="Try clearing your search or status filter to view registered students."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paged.map((p) => (
            <StudentCard
              key={p.id}
              portfolio={p}
              examConfigs={examConfigs}
              institution={institution}
              sessionName={sessionName}
              readOnly={readOnly}
            />
          ))}
        </div>
      ) : (
        <GlassCard padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs font-medium text-slate-500 dark:border-slate-700/80 dark:text-slate-400">
                <th className="px-4 py-3">Roll</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Academic Avg</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {paged.map((p) => {
                const comp = calculatePortfolioCompletion(p, examConfigs, institution)
                const avg = calculateStudentAcademicAverage(p, examConfigs)
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {p.rollNo}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/teacher/students/${p.id}/analytics`}
                        className="flex items-center gap-2.5 font-medium text-slate-900 hover:text-indigo-600 dark:text-slate-100"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/12 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                          {getInitials(p.studentName)}
                        </span>
                        {p.studentName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {formatClassLabel(p.className, p.sectionName)}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {comp.overallStatus} ({comp.currentCompletionPct}%)
                    </td>
                    <td className="px-4 py-3 text-xs font-medium tabular-nums">
                      {avg !== null ? `${avg.toFixed(1)}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                      {formatDateDisplay(p.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/teacher/students/${p.id}/portfolio`}>
                          <GlassButton size="sm" variant="secondary">
                            {readOnly ? 'View Report' : 'Portfolio'}
                          </GlassButton>
                        </Link>
                        <GlassButton
                          size="sm"
                          variant="ghost"
                          onClick={() => downloadIndividualPortfolioPdf(p, sessionName)}
                          aria-label={`Download PDF for ${p.studentName}`}
                        >
                          <Download size={14} strokeWidth={1.5} />
                        </GlassButton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </GlassCard>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </GlassButton>
            <span className="tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </GlassButton>
          </div>
        </div>
      )}
    </div>
  )
}
