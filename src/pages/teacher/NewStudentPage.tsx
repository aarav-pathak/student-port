import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, Upload, UserPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import { csvStudentRowSchema, studentPersonalInfoSchema } from '@/utils/validation'

export function NewStudentPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: assignments = [] } = useQuery({
    queryKey: ['assignments', user?.id],
    queryFn: () => dataService.getAssignments(user?.role === 'class_teacher' ? user.id : undefined),
    enabled: Boolean(user),
  })

  const primary = assignments[0]

  const [studentName, setStudentName] = useState('')
  const [parentName, setParentName] = useState('')
  const [admissionNo, setAdmissionNo] = useState('')
  const [rollNo, setRollNo] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [csvResult, setCsvResult] = useState<{
    imported: number
    skipped: Array<{ rollNo: string; reason: string }>
  } | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    setError(null)

    const parsed = studentPersonalInfoSchema.safeParse({
      studentName,
      parentName,
      admissionNo,
      sectionId: primary?.sectionId ?? '',
      rollNo,
      dateOfBirth,
    })

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid student details')
      return
    }

    setSaving(true)
    try {
      const created = await dataService.createStudentPortfolio(
        {
          studentName: parsed.data.studentName,
          parentName: parsed.data.parentName,
          admissionNo: parsed.data.admissionNo,
          rollNo: parsed.data.rollNo,
          dateOfBirth: parsed.data.dateOfBirth,
          classId: primary?.classId,
          sectionId: primary?.sectionId,
        },
        user
      )
      await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
      navigate(`/teacher/students/${created.id}/portfolio`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register student')
    } finally {
      setSaving(false)
    }
  }

  const handleCsvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setError(null)
    setCsvResult(null)

    const text = await file.text()
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)

    if (lines.length < 2) {
      setError('CSV must contain a header row and at least one student row.')
      return
    }

    const validRows: Array<{
      studentName: string
      parentName: string
      rollNo: string
      dateOfBirth: string
      admissionNo: string
    }> = []
    const preSkipped: Array<{ rollNo: string; reason: string }> = []

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''))
      const candidate = {
        studentName: cols[0] ?? '',
        parentName: cols[1] ?? '',
        rollNo: cols[2] ?? '',
        dateOfBirth: cols[3] ?? '',
        admissionNo: cols[4] ?? '',
      }
      const check = csvStudentRowSchema.safeParse(candidate)
      if (!check.success) {
        preSkipped.push({
          rollNo: candidate.rollNo || `Row ${i + 1}`,
          reason: check.error.issues[0]?.message ?? 'Invalid row',
        })
      } else {
        validRows.push(check.data)
      }
    }

    const res = await dataService.bulkImportStudents(validRows, user)
    await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
    setCsvResult({
      imported: res.imported,
      skipped: [...preSkipped, ...res.skipped],
    })
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link
              to="/teacher/students"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <ArrowLeft size={14} strokeWidth={1.5} />
              Back to Students
            </Link>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Register Student
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Uses only the prescribed Section 1 fields. Class and class teacher are assigned by the school.
            </p>
          </div>
        </div>

        <GlassCard padding="lg">
          <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
            Individual Student Registration
          </h2>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-500/30 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Student’s Name *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Full name"
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Father’s/Mother’s Name
              </label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="Parent or guardian name"
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Admission No.
              </label>
              <input
                type="text"
                value={admissionNo}
                onChange={(e) => setAdmissionNo(e.target.value)}
                placeholder="e.g., 2026/480"
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Roll No. *
              </label>
              <input
                type="text"
                required
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="e.g., 41"
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Date of Birth
              </label>
              <input
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Class</label>
              <input
                type="text"
                disabled
                value={primary?.className ?? '8'}
                className="h-10 w-full rounded-xl border border-slate-200/70 bg-slate-100 px-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                Class teacher
              </label>
              <input
                type="text"
                disabled
                value={primary?.teacherName ?? user?.fullName ?? ''}
                className="h-10 w-full rounded-xl border border-slate-200/70 bg-slate-100 px-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end pt-2">
              <GlassButton type="submit" variant="primary" disabled={saving}>
                <UserPlus size={15} strokeWidth={1.5} />
                {saving ? 'Registering...' : 'Register Student & Open Portfolio'}
              </GlassButton>
            </div>
          </form>
        </GlassCard>

        <GlassCard padding="lg">
          <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
            Bulk CSV Roster Import
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Upload a CSV file with columns: <code>student_name,parent_name,roll_no,date_of_birth</code> (YYYY-MM-DD). Duplicate roll numbers are automatically rejected.
          </p>

          <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-sm font-medium text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
            <Upload size={16} strokeWidth={1.5} />
            <span>Select CSV file to import</span>
            <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
          </label>

          {csvResult && (
            <div className="mt-4 space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-50/70 p-3.5 text-xs dark:bg-emerald-950/30">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 size={15} strokeWidth={1.5} />
                Imported {csvResult.imported} student(s).
              </div>
              {csvResult.skipped.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-5 text-amber-800 dark:text-amber-300">
                  {csvResult.skipped.map((s, idx) => (
                    <li key={idx}>
                      Roll {s.rollNo}: {s.reason}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}
