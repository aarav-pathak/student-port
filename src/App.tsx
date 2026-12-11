import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import {
  AdminAssignmentsPage,
  AdminClassesPage,
  AdminDashboardPage,
  AdminReportsPage,
  AdminSectionsPage,
  AdminSessionsPage,
  AdminSettingsPage,
  AdminStudentsPage,
  AdminTeachersPage,
} from '@/pages/admin/AdminPages'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { UnauthorizedPage } from '@/pages/auth/UnauthorizedPage'
import {
  AcademicProgressPage,
  BehaviourDevelopmentPage,
  MonthlyProgressPage,
  SkillDevelopmentPage,
} from '@/pages/teacher/BulkPages'
import { ClassAnalyticsPage } from '@/pages/teacher/ClassAnalyticsPage'
import { MyClassPage } from '@/pages/teacher/MyClassPage'
import { NewStudentPage } from '@/pages/teacher/NewStudentPage'
import { ReportsPage } from '@/pages/teacher/ReportsPage'
import { StudentAnalyticsPage } from '@/pages/teacher/StudentAnalyticsPage'
import { StudentPortfolioPage } from '@/pages/teacher/StudentPortfolioPage'
import { StudentsPage } from '@/pages/teacher/StudentsPage'
import { TeacherDashboardPage } from '@/pages/teacher/TeacherDashboardPage'
import { TeacherSettingsPage } from '@/pages/teacher/TeacherSettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return (
    <Navigate
      to={user.role === 'class_teacher' ? '/teacher/dashboard' : '/admin/dashboard'}
      replace
    />
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Class Teacher Routes */}
              <Route
                path="/teacher/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <TeacherDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/class"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <MyClassPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <StudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students/new"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <NewStudentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students/:studentId/portfolio"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <StudentPortfolioPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/students/:studentId/analytics"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <StudentAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/academic-progress"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <AcademicProgressPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/monthly-progress"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <MonthlyProgressPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/skill-development"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <SkillDevelopmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/behaviour-development"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'superadministrator']}>
                    <BehaviourDevelopmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/class-analytics"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <ClassAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/reports"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/settings"
                element={
                  <ProtectedRoute allowedRoles={['class_teacher', 'administrator', 'superadministrator']}>
                    <TeacherSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Administrator Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['administrator', 'superadministrator']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/teachers"
                element={
                  <ProtectedRoute allowedRoles={['superadministrator']}>
                    <AdminTeachersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/students"
                element={
                  <ProtectedRoute allowedRoles={['administrator', 'superadministrator']}>
                    <AdminStudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/classes"
                element={
                  <ProtectedRoute allowedRoles={['superadministrator']}>
                    <AdminClassesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/sections"
                element={
                  <ProtectedRoute allowedRoles={['superadministrator']}>
                    <AdminSectionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/assignments"
                element={
                  <ProtectedRoute allowedRoles={['superadministrator']}>
                    <AdminAssignmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/academic-sessions"
                element={
                  <ProtectedRoute allowedRoles={['administrator', 'superadministrator']}>
                    <AdminSessionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['administrator', 'superadministrator']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['superadministrator']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
