import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { FolderArchive, UserPlus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { BulkDownloadDialog } from '@/components/shared/BulkDownloadDialog'
import { StudentDirectory } from '@/components/students/StudentDirectory'
import { GlassButton } from '@/components/ui/GlassButton'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'

export function StudentsPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [bulkOpen, setBulkOpen] = useState(false)

  const initialStatus =
    searchParams.get('status') === 'incomplete' ? 'incomplete' : 'all'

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

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  const sample = portfolios[0]

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Students
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Click any student name to open their ten-section portfolio.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <GlassButton variant="secondary" size="sm" onClick={() => setBulkOpen(true)}>
              <FolderArchive size={15} strokeWidth={1.5} />
              Bulk Download
            </GlassButton>
            {user?.role !== 'administrator' && (
              <Link to="/teacher/students/new">
                <GlassButton variant="primary" size="sm">
                  <UserPlus size={15} strokeWidth={1.5} />
                  Add Student
                </GlassButton>
              </Link>
            )}
          </div>
        </div>

        <StudentDirectory
          portfolios={portfolios}
          examConfigs={examConfigs}
          institution={institution}
          sessionName={session?.name ?? '2026–27'}
          readOnly={user?.role === 'administrator'}
          initialStatusFilter={initialStatus}
        />
      </div>

      <BulkDownloadDialog
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        portfolios={portfolios}
        examConfigs={examConfigs}
        institution={institution}
        className={sample?.className ?? '8'}
        sectionName={sample?.sectionName ?? ''}
        sessionName={session?.name ?? '2026–27'}
      />
    </DashboardLayout>
  )
}
