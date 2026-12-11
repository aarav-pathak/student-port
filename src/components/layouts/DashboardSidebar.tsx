import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
}

const TEACHER_NAV: NavItem[] = [
  { label: 'Overview', to: '/teacher/dashboard', icon: LayoutDashboard },
  { label: 'My Class', to: '/teacher/class', icon: GraduationCap },
  { label: 'Students', to: '/teacher/students', icon: Users },
  { label: 'Academic Progress', to: '/teacher/academic-progress', icon: BookOpen },
  { label: 'Monthly Progress', to: '/teacher/monthly-progress', icon: CalendarDays },
  { label: 'Skill Development', to: '/teacher/skill-development', icon: Award },
  { label: 'Behaviour & Personality', to: '/teacher/behaviour-development', icon: HeartHandshake },
  { label: 'Portfolio Reports', to: '/teacher/reports', icon: FileSpreadsheet },
  { label: 'Class Analytics', to: '/teacher/class-analytics', icon: BarChart3 },
  { label: 'Settings', to: '/teacher/settings', icon: Settings },
]

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Teachers', to: '/admin/teachers', icon: Users },
  { label: 'Students', to: '/admin/students', icon: GraduationCap },
  { label: 'Classes', to: '/admin/classes', icon: BookOpen },
  { label: 'Sections', to: '/admin/sections', icon: CalendarDays },
  { label: 'Assignments', to: '/admin/assignments', icon: HeartHandshake },
  { label: 'Academic Sessions', to: '/admin/academic-sessions', icon: Calendar },
  { label: 'Reports', to: '/admin/reports', icon: FileSpreadsheet },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
]

export function DashboardSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const items = user?.role !== 'class_teacher' ? ADMIN_NAV : TEACHER_NAV

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col glass-panel border-r border-slate-200/70 dark:border-slate-800/80 transition-[width,transform] duration-200 lg:static lg:translate-x-0',
          collapsed ? 'lg:w-16' : 'lg:w-60',
          mobileOpen ? 'w-64 translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/70 px-4 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white font-heading font-semibold text-sm">
              CP
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                  ClassPulse
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {user?.role === 'class_teacher'
                    ? 'Class Portfolio'
                    : user?.role === 'superadministrator'
                      ? 'Super administrator'
                      : 'Administrator'}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:inline-flex cursor-pointer"
          >
            {collapsed ? <ChevronRight size={16} strokeWidth={1.5} /> : <ChevronLeft size={16} strokeWidth={1.5} />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          {items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  cn(
                    'flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900/6 text-slate-900 dark:bg-white/10 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-900/4 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-100',
                    collapsed && 'lg:justify-center lg:px-2'
                  )
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={16} strokeWidth={1.5} className="shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-200/70 p-3 dark:border-slate-800/80">
          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-300 transition-colors cursor-pointer',
              collapsed && 'lg:justify-center lg:px-2'
            )}
          >
            <LogOut size={17} strokeWidth={1.5} className="shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
