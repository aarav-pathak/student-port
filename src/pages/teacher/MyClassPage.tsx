import { useQuery } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { StudentPerformanceMatrix } from '@/components/students/StudentPerformanceMatrix'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { formatClassLabel } from '@/lib/utils'

export function MyClassPage() {
  const { user } = useAuth()

  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments', user?.id],
    queryFn: () => dataService.getAssignments(user?.id),
    enabled: Boolean(user),
  })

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
        <LoadingSkeleton rows={5} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            My Assigned Class
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Class-wise portfolio responsibility as assigned by the school administration.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {assignments.map((a) => (
            <GlassCard key={a.id} padding="md">
              <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Session {a.sessionName}
              </div>
              <div className="mt-1 font-heading text-lg font-semibold text-slate-900 dark:text-slate-100">
                {formatClassLabel(a.className, a.sectionName)}
              </div>
              <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Class Teacher: {a.teacherName}
              </div>
              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {portfolios.filter((p) => p.classId === a.classId && p.sectionId === a.sectionId).length} enrolled students
              </div>
            </GlassCard>
          ))}
        </div>

        <StudentPerformanceMatrix
          portfolios={portfolios}
          examConfigs={examConfigs}
          institution={institution}
        />
      </div>
    </DashboardLayout>
  )
}
