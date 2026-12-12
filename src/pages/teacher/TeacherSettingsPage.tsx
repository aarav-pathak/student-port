import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Save } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { OFFICIAL_EXAMS } from '@/types/domain'
import { getMaxMarks } from '@/utils/calculations'

export function TeacherSettingsPage() {
  const { user, refreshUser } = useAuth()
  const queryClient = useQueryClient()
  const isSuperAdmin = user?.role === 'superadministrator'

  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
  })

  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !isSuperAdmin) return
    setError(null)
    setSaved(false)
    try {
      const updated = await dataService.updateProfile(
        user.id,
        { fullName, email },
        user
      )
      refreshUser(updated)
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.')
    }
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link
            to="/teacher/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            Back to Home
          </Link>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Settings
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Appearance preferences, profile details, and examination configuration.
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
              Profile
            </h2>
            {isSuperAdmin && (
              <Link to="/admin/teachers">
                <GlassButton size="sm" variant="secondary">
                  Manage All Profiles
                </GlassButton>
              </Link>
            )}
          </div>

          {error && (
            <div className="mt-3 rounded-xl border border-red-500/30 bg-red-50/80 px-3 py-2 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          {isSuperAdmin ? (
            <form onSubmit={handleSaveProfile} className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-500">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    setSaved(false)
                  }}
                  className="h-9 w-full rounded-lg px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setSaved(false)
                  }}
                  className="h-9 w-full rounded-lg px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-3">
                <GlassButton type="submit" size="sm" variant="primary">
                  <Save size={14} strokeWidth={1.5} />
                  Update Profile
                </GlassButton>
                {saved && <span className="text-xs font-medium text-emerald-600">Saved.</span>}
              </div>
            </form>
          ) : (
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
          )}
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
