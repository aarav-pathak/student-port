import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LogOut, Pencil, Plus, Save, Settings, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { MetricCard } from '@/components/students/MetricCard'
import { StudentDirectory } from '@/components/students/StudentDirectory'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { downloadCompleteClassSummaryReport } from '@/services/pdfReports'
import { OFFICIAL_EXAMS, type UserProfile, type UserRole } from '@/types/domain'
import { calculateClassAnalytics } from '@/utils/calculations'

export function AdminDashboardPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [settingsOpen, setSettingsOpen] = useState(false)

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

  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution)
  const teacherCount = new Set(portfolios.map((portfolio) => portfolio.classTeacherName.trim()).filter(Boolean)).size
  const classGroups = new Map<string, {
    className: string
    sectionName: string
    teacherName: string
    portfolios: typeof portfolios
  }>()
  for (const portfolio of portfolios) {
    const key = `${portfolio.className}:${portfolio.sectionName}`
    const group = classGroups.get(key)
    if (group) {
      group.portfolios.push(portfolio)
    } else {
      classGroups.set(key, {
        className: portfolio.className,
        sectionName: portfolio.sectionName,
        teacherName: portfolio.classTeacherName,
        portfolios: [portfolio],
      })
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Institution Overview
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            {institution.name} · Class-wise portfolio completion and governance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/students">
            <GlassButton size="sm" variant="primary">All Students</GlassButton>
          </Link>
          <Link to="/admin/reports">
            <GlassButton size="sm" variant="secondary">Reports</GlassButton>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MetricCard label="Total Students" value={analytics.totalStudents} />
          <MetricCard label="Class Teachers" value={teacherCount} tone="indigo" />
          <MetricCard label="Completed Portfolios" value={analytics.completedCount} tone="emerald" />
          <MetricCard label="Completion Rate" value={`${analytics.classCompletionPct}%`} tone="cyan" />
        </div>

        <GlassCard>
          <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
            Class-wise Portfolio Completion
          </h2>
          <div className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-800">
            {Array.from(classGroups.values()).map((group) => {
              const clsStats = calculateClassAnalytics(group.portfolios, examConfigs, institution)
              return (
                <div key={`${group.className}:${group.sectionName}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      Class {group.className}{group.sectionName ? ` · Section ${group.sectionName}` : ''}
                    </div>
                    <div className="text-xs text-slate-500">Class Teacher: {group.teacherName}</div>
                  </div>
                  <div className="flex items-center gap-4 text-xs tabular-nums">
                    <span>{clsStats.totalStudents} students</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {clsStats.classCompletionPct}% complete
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>

        <div className="relative flex justify-start pt-2">
          {settingsOpen && (
            <GlassCard padding="sm" className="absolute bottom-12 left-0 z-20 w-[min(20rem,calc(100vw-2rem))]">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user?.fullName}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{user?.email}</div>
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
            </GlassCard>
          )}
          <GlassButton
            size="sm"
            variant="secondary"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <Settings size={15} strokeWidth={1.5} />
            Settings
          </GlassButton>
        </div>
      </div>
    </DashboardLayout>
  )
}

export function AdminTeachersPage() {
  const { user, refreshUser } = useAuth()
  const queryClient = useQueryClient()
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => dataService.getProfiles(),
  })
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<UserRole>('class_teacher')
  const [formError, setFormError] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editRole, setEditRole] = useState<UserRole>('class_teacher')
  const [editActive, setEditActive] = useState(true)

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    try {
      await dataService.addTeacherProfile(fullName, email, role, user)
      setFullName('')
      setEmail('')
      setRole('class_teacher')
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to add profile.')
    }
  }

  const startEdit = (profile: UserProfile) => {
    setFormError(null)
    setEditingId(profile.id)
    setEditName(profile.fullName)
    setEditEmail(profile.email)
    setEditRole(profile.role)
    setEditActive(profile.isActive)
  }

  const handleSaveEdit = async (profileId: string) => {
    setFormError(null)
    try {
      const updated = await dataService.updateProfile(
        profileId,
        {
          fullName: editName,
          email: editEmail,
          role: editRole,
          isActive: editActive,
        },
        user
      )
      if (user?.id === updated.id) {
        refreshUser(updated)
      }
      setEditingId(null)
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
      await queryClient.invalidateQueries({ queryKey: ['assignments'] })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to update profile.')
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to="/teacher/dashboard"
              className="mb-1 inline-block text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              ← Back to Home
            </Link>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Manage Profiles
            </h1>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300"
          >
            {formError}
          </div>
        )}

        <GlassCard>
          <h2 className="mb-3 font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
            Add Profile
          </h2>
          <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[180px]">
              <label className="mb-1 block text-xs font-medium">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="h-9 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@school.edu"
                className="h-9 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="min-w-[150px]">
              <label className="mb-1 block text-xs font-medium">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="h-9 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="class_teacher">Class teacher</option>
                <option value="administrator">Administrator</option>
                <option value="superadministrator">Super administrator</option>
              </select>
            </div>
            <GlassButton type="submit" variant="primary" size="sm">
              <Plus size={14} strokeWidth={1.5} />
              Add Profile
            </GlassButton>
          </form>
        </GlassCard>

        <GlassCard padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs text-slate-500 dark:border-slate-700/80">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {profiles.map((p) => {
                const isEditing = editingId === p.id
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Edit full name"
                          className="h-9 w-full min-w-[140px] rounded-lg px-2.5 text-sm"
                        />
                      ) : (
                        p.fullName
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {isEditing ? (
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          aria-label="Edit email"
                          className="h-9 w-full min-w-[170px] rounded-lg px-2.5 text-sm"
                        />
                      ) : (
                        p.email
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {isEditing ? (
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value as UserRole)}
                          aria-label="Edit role"
                          className="h-9 rounded-lg px-2 text-xs"
                        >
                          <option value="class_teacher">Class teacher</option>
                          <option value="administrator">Administrator</option>
                          <option value="superadministrator">Super administrator</option>
                        </select>
                      ) : p.role === 'administrator' ? (
                        'Administrator'
                      ) : p.role === 'superadministrator' ? (
                        'Super administrator'
                      ) : (
                        'Class teacher'
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {isEditing ? (
                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={editActive}
                            onChange={(e) => setEditActive(e.target.checked)}
                            className="h-4 w-4 rounded"
                          />
                          <span>Active</span>
                        </label>
                      ) : p.isActive ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Active</span>
                      ) : (
                        <span className="text-slate-400">Inactive</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1.5">
                          <GlassButton
                            size="sm"
                            variant="primary"
                            onClick={() => void handleSaveEdit(p.id)}
                          >
                            <Save size={13} strokeWidth={1.5} />
                            Save
                          </GlassButton>
                          <GlassButton
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingId(null)}
                          >
                            <X size={13} strokeWidth={1.5} />
                            Cancel
                          </GlassButton>
                        </div>
                      ) : (
                        <GlassButton
                          size="sm"
                          variant="secondary"
                          onClick={() => startEdit(p)}
                        >
                          <Pencil size={13} strokeWidth={1.5} />
                          Edit
                        </GlassButton>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}

export function AdminStudentsPage() {
  const { user } = useAuth()
  const { data: portfolios = [] } = useQuery({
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

  if (!institution) return null

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          All Institution Students
        </h1>
        <StudentDirectory
          portfolios={portfolios}
          examConfigs={examConfigs}
          institution={institution}
          sessionName={session?.name ?? '2026–27'}
        readOnly={user?.role === 'administrator'}
        />
      </div>
    </DashboardLayout>
  )
}

export function AdminClassesPage() {
  const queryClient = useQueryClient()
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => dataService.getClasses(),
  })
  const [name, setName] = useState('')

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await dataService.addClass(name)
    setName('')
    await queryClient.invalidateQueries({ queryKey: ['classes'] })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Classes
        </h1>
        <GlassCard>
          <form onSubmit={handleAdd} className="flex items-end gap-3">
            <div className="flex-1 max-w-xs">
              <label className="mb-1 block text-xs font-medium">Class Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., 5th"
                className="h-9 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <GlassButton type="submit" variant="primary" size="sm">
              <Plus size={14} strokeWidth={1.5} />
              Create Class
            </GlassButton>
          </form>
        </GlassCard>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {classes.map((c) => (
            <GlassCard key={c.id}>
              <div className="font-heading text-lg font-semibold">Class {c.name}</div>
            </GlassCard>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

export function AdminSectionsPage() {
  const queryClient = useQueryClient()
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => dataService.getClasses(),
  })
  const { data: sections = [] } = useQuery({
    queryKey: ['sections'],
    queryFn: () => dataService.getSections(),
  })
  const [classId, setClassId] = useState('')
  const [name, setName] = useState('')

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault()
    const targetClass = classId || classes[0]?.id
    if (!targetClass || !name.trim()) return
    await dataService.addSection(targetClass, name)
    setName('')
    await queryClient.invalidateQueries({ queryKey: ['sections'] })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Sections
        </h1>
        <GlassCard>
          <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Class</label>
              <select
                value={classId || classes[0]?.id || ''}
                onChange={(e) => setClassId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    Class {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Section Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., C"
                className="h-9 w-28 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <GlassButton type="submit" variant="primary" size="sm">
              <Plus size={14} strokeWidth={1.5} />
              Add Section
            </GlassButton>
          </form>
        </GlassCard>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {sections.map((s) => {
            const cls = classes.find((c) => c.id === s.classId)
            return (
              <GlassCard key={s.id}>
                <div className="text-xs text-slate-500">Class {cls?.name}</div>
                <div className="font-heading text-lg font-semibold">Section {s.name}</div>
              </GlassCard>
            )
          })}
        </div>
      </div>
    </DashboardLayout>
  )
}

export function AdminAssignmentsPage() {
  const queryClient = useQueryClient()
  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => dataService.getAssignments(),
  })
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles'],
    queryFn: () => dataService.getProfiles(),
  })
  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => dataService.getClasses(),
  })
  const { data: sections = [] } = useQuery({
    queryKey: ['sections'],
    queryFn: () => dataService.getSections(),
  })

  const teachers = profiles.filter((p) => p.role === 'class_teacher')
  const [teacherId, setTeacherId] = useState('')
  const [classId, setClassId] = useState('')
  const [sectionId, setSectionId] = useState('')
  const selectedClassId = classId || classes[0]?.id || ''
  const availableSections = sections.filter((section) => section.classId === selectedClassId)

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault()
    const t = teacherId || teachers[0]?.id
    const c = selectedClassId
    const s = sectionId || availableSections[0]?.id || null
    if (!t || !c) return
    await dataService.assignTeacher({ teacherId: t, classId: c, sectionId: s })
    await queryClient.invalidateQueries({ queryKey: ['assignments'] })
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Class Teacher Assignments
        </h1>
        <GlassCard>
          <form onSubmit={handleAssign} className="flex flex-wrap items-end gap-3">
            <select
              value={teacherId || teachers[0]?.id || ''}
              onChange={(e) => setTeacherId(e.target.value)}
              className="h-9 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>
            <select
              value={classId || classes[0]?.id || ''}
              onChange={(e) => setClassId(e.target.value)}
              className="h-9 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Class {c.name}
                </option>
              ))}
            </select>
            {availableSections.length > 0 ? <select
              value={sectionId || availableSections[0]?.id || ''}
              onChange={(e) => setSectionId(e.target.value)}
              className="h-9 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {availableSections.map((s) => <option key={s.id} value={s.id}>Section {s.name}</option>)}
            </select> : <span className="px-2 py-2 text-xs text-slate-500">Whole class · no sections</span>}
            <GlassButton type="submit" variant="primary" size="sm">
              Assign Teacher
            </GlassButton>
          </form>
        </GlassCard>

        <GlassCard padding="none">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs text-slate-500 dark:border-slate-700/80">
                <th className="px-4 py-3">Class Teacher</th>
                <th className="px-4 py-3">Class</th>
                {assignments.some((assignment) => assignment.sectionName) && <th className="px-4 py-3">Section</th>}
                <th className="px-4 py-3">Session</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-medium">{a.teacherName}</td>
                  <td className="px-4 py-3">{a.className}</td>
                  {assignments.some((assignment) => assignment.sectionName) && <td className="px-4 py-3">{a.sectionName || '—'}</td>}
                  <td className="px-4 py-3 text-xs text-slate-500">{a.sessionName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}

export function AdminSessionsPage() {
  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => dataService.getSessions(),
  })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Academic Sessions
        </h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {sessions.map((s) => (
            <GlassCard key={s.id}>
              <div className="flex items-center justify-between">
                <div className="font-heading text-lg font-semibold">{s.name}</div>
                {s.isActive && (
                  <span className="rounded-lg bg-emerald-500/12 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Active
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {s.startDate} to {s.endDate}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}

export function AdminReportsPage() {
  const { user } = useAuth()
  const { data: portfolios = [] } = useQuery({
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

  if (!institution) return null

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Institutional Reports
        </h1>
        <GlassCard>
          <h2 className="font-heading text-base font-semibold">Class 8 Summary</h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Authorized institutional summary export.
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
                '8',
                '',
                'Sulochana Tripathi',
                '2026–27'
              )
            }
          >
            Download Class Summary PDF
          </GlassButton>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}

export function AdminSettingsPage() {
  const queryClient = useQueryClient()
  const { data: institution } = useQuery({
    queryKey: ['institution'],
    queryFn: () => dataService.getInstitution(),
  })
  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
  })
  const [threshold, setThreshold] = useState<string>('')
  const [saved, setSaved] = useState(false)
  const [examError, setExamError] = useState('')

  if (!institution) return null

  const handleSaveInstitution = async (e: FormEvent) => {
    e.preventDefault()
    const num = Number(threshold || institution.academicSupportThresholdPct)
    await dataService.updateInstitution({ academicSupportThresholdPct: num })
    await queryClient.invalidateQueries({ queryKey: ['institution'] })
    setSaved(true)
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Institution &amp; Examination Settings
        </h1>

        <GlassCard>
          <h2 className="font-heading text-sm font-semibold">Institution Configuration</h2>
          <form onSubmit={handleSaveInstitution} className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Academic Support Threshold (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                defaultValue={institution.academicSupportThresholdPct}
                onChange={(e) => {
                  setThreshold(e.target.value)
                  setSaved(false)
                }}
                className="h-9 w-36 rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <GlassButton type="submit" variant="primary" size="sm">
              <Save size={14} strokeWidth={1.5} />
              Save Threshold
            </GlassButton>
            {saved && (
              <span className="ml-3 text-xs font-medium text-emerald-600">Updated.</span>
            )}
          </form>
        </GlassCard>

        <GlassCard>
          <h2 className="font-heading text-sm font-semibold">
            Examination Maximum Marks Configuration
          </h2>
          {examError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{examError}</p>}
          <div className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-800">
            {OFFICIAL_EXAMS.map((exam) => {
              const cfg = examConfigs.find((c) => c.examCode === exam.code && c.subjectCode === 'all')
              return (
                <div key={exam.code} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium">{exam.name}</span>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={200}
                      key={cfg?.maxMarks ?? exam.defaultMaxMarks}
                      defaultValue={cfg?.maxMarks ?? exam.defaultMaxMarks}
                      disabled={!cfg}
                      onBlur={async (e) => {
                        const input = e.currentTarget
                        if (!cfg || input.valueAsNumber === cfg.maxMarks) return
                        setExamError('')
                        if (!input.value || !input.validity.valid) {
                          input.value = String(cfg.maxMarks)
                          setExamError('Enter a maximum between 1 and 200.')
                          return
                        }
                        try {
                          await dataService.updateExamConfig(cfg.id, input.valueAsNumber)
                          await queryClient.invalidateQueries({ queryKey: ['exam-configs'] })
                        } catch {
                          input.value = String(cfg.maxMarks)
                          setExamError('Could not save the exam maximum. Try again.')
                        }
                      }}
                      className="h-8 w-20 rounded-lg border border-slate-200/90 bg-white/90 px-2 text-center text-xs tabular-nums dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}
