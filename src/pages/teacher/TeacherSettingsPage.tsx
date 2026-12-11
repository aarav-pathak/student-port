import { useQuery } from '@tanstack/react-query'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { GlassCard } from '@/components/ui/GlassCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { OFFICIAL_EXAMS } from '@/types/domain'
import { getMaxMarks } from '@/utils/calculations'

export function TeacherSettingsPage() {
  const { user } = useAuth()
  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
  })

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Settings
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Appearance preferences and active examination configuration.
          </p>
        </div>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                Theme Preference
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose Light, Dark, or System appearance.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
            Teacher Profile
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <div className="text-xs text-slate-500">Full Name</div>
              <div className="font-medium">{user?.fullName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Email</div>
              <div className="font-medium">{user?.email}</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
            Configured Examination Maximum Marks
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {OFFICIAL_EXAMS.map((exam) => (
              <div
                key={exam.code}
                className="rounded-xl border border-slate-200/80 p-3 text-xs dark:border-slate-700/80"
              >
                <div className="font-medium text-slate-700 dark:text-slate-300">{exam.name}</div>
                <div className="mt-1 font-heading text-lg font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {getMaxMarks(examConfigs, exam.code, 'english')}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}
