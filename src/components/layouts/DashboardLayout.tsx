import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  FileSpreadsheet,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { GradientBackground } from '@/components/ui/GradientBackground'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { dataService } from '@/services/dataService'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
  superAdminOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/teacher/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/teacher/students', icon: Users },
  { label: 'Class Analytics', to: '/teacher/class-analytics', icon: BarChart3 },
  { label: 'Reports & Templates', to: '/teacher/reports', icon: FileSpreadsheet },
  { label: 'Bulk Marks', to: '/teacher/academic-progress', icon: BookOpen, superAdminOnly: true },
  { label: 'Bulk Monthly', to: '/teacher/monthly-progress', icon: CalendarDays, superAdminOnly: true },
  { label: 'Bulk Skills', to: '/teacher/skill-development', icon: Award, superAdminOnly: true },
  { label: 'Bulk Behaviour', to: '/teacher/behaviour-development', icon: HeartHandshake, superAdminOnly: true },
  { label: 'Super Admin', to: '/admin/dashboard', icon: ShieldCheck, superAdminOnly: true },
  { label: 'Settings', to: '/teacher/settings', icon: Settings },
]

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const { data: session } = useQuery({
    queryKey: ['active-session'],
    queryFn: () => dataService.getActiveSession(),
  })

  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments', user?.id, user?.role],
    queryFn: () =>
      dataService.getAssignments(user?.role === 'class_teacher' ? user.id : undefined),
    enabled: Boolean(user),
  })

  const isSuperAdmin = user?.role === 'superadministrator' || user?.role === 'class_teacher'
  const visibleItems = NAV_ITEMS.filter((item) => !item.superAdminOnly || isSuperAdmin)
  const primaryAssignment = assignments[0]

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <GradientBackground>
      <div className="min-h-screen w-full">
        {/* Clean, mobile-first top bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
              >
                <Menu size={18} strokeWidth={1.5} />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ClassPulse
                  </span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {user?.role === 'superadministrator'
                      ? 'Super Admin'
                      : user?.role === 'administrator'
                        ? 'Admin (Read-Only)'
                        : 'Class Teacher'}
                  </span>
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {primaryAssignment ? `Class ${primaryAssignment.className}` : 'Class 8'}
                  {primaryAssignment?.sectionName ? ` ${primaryAssignment.sectionName}` : ''}
                  {` · ${session?.name ?? '2026–27'}`}
                </div>
              </div>
            </div>

            {/* Desktop horizontal nav */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
              {visibleItems.slice(0, 6).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                      isActive
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              {visibleItems.length > 6 && (
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  More
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle />
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <LogOut size={14} strokeWidth={1.5} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Slide-over navigation drawer (Mobile + Desktop "More") */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex w-64 flex-col border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 dark:border-slate-800">
                <span className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <nav className="mt-3 flex-1 space-y-1 overflow-y-auto" aria-label="Drawer navigation">
                {visibleItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        )
                      }
                    >
                      <Icon size={16} strokeWidth={1.5} />
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </nav>
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </GradientBackground>
  )
}
