import { useState } from 'react'
import { CheckCircle2, Save } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import {
  OFFICIAL_EXAMS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type ExamConfiguration,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'
import { getMaxMarks } from '@/utils/calculations'
import { validateMarkValue } from '@/utils/validation'

export function BulkMarksEditor({
  portfolios,
  examConfigs,
  onSaveBulk,
}: {
  portfolios: StudentPortfolio[]
  examConfigs: ExamConfiguration[]
  onSaveBulk: (updated: StudentPortfolio[]) => Promise<void>
}) {
  const [selectedExam, setSelectedExam] = useState<ExamCode>('ut2')
  const [drafts, setDrafts] = useState<StudentPortfolio[]>(() =>
    [...portfolios].sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))
  )
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleMarkChange = (
    portfolioId: string,
    subjectCode: SubjectCode,
    rawValue: string
  ) => {
    setSavedMsg(null)
    setErrorMsg(null)
    const maxMarks = getMaxMarks(examConfigs, selectedExam, subjectCode)
    const parsed = rawValue.trim() === '' ? null : Number(rawValue)

    if (parsed !== null) {
      const check = validateMarkValue(parsed, maxMarks)
      if (!check.valid) {
        setErrorMsg(`${subjectCode.toUpperCase()}: ${check.error}`)
        return
      }
    }

    setDrafts((prev) =>
      prev.map((p) => {
        if (p.id !== portfolioId) return p
        const nextMarks = p.academicMarks.map((m) =>
          m.examCode === selectedExam && m.subjectCode === subjectCode
            ? { ...m, marksObtained: parsed, status: 'present' as const }
            : m
        )
        return { ...p, academicMarks: nextMarks }
      })
    )
  }

  const handleSaveAll = async () => {
    setSaving(true)
    setErrorMsg(null)
    try {
      await onSaveBulk(drafts)
      setSavedMsg(`Saved ${OFFICIAL_EXAMS.find((e) => e.code === selectedExam)?.name} marks for ${drafts.length} students.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save bulk marks')
    } finally {
      setSaving(false)
    }
  }

  return (
    <GlassCard padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-700/80">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Examination:
            <select
              value={selectedExam}
              onChange={(e) => {
                setSelectedExam(e.target.value as ExamCode)
                setSavedMsg(null)
              }}
              className="ml-2 h-8 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 text-xs font-medium text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100"
            >
              {OFFICIAL_EXAMS.map((exam) => (
                <option key={exam.code} value={exam.code}>
                  {exam.name}
                </option>
              ))}
            </select>
          </label>

          {savedMsg && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={14} strokeWidth={1.5} />
              {savedMsg}
            </span>
          )}
          {errorMsg && (
            <span className="text-xs font-medium text-red-600 dark:text-red-400">{errorMsg}</span>
          )}
        </div>

        <GlassButton variant="primary" size="sm" onClick={handleSaveAll} disabled={saving}>
          <Save size={14} strokeWidth={1.5} />
          {saving ? 'Saving...' : 'Save All Marks'}
        </GlassButton>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-300">
              <th className="px-3 py-2.5">Roll</th>
              <th className="px-3 py-2.5">Student</th>
              {OFFICIAL_SUBJECTS.map((sub) => {
                const max = getMaxMarks(examConfigs, selectedExam, sub.code as SubjectCode)
                return (
                  <th key={sub.code} className="px-3 py-2.5 text-center">
                    {sub.name} <span className="font-normal text-slate-400">(/{max})</span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
            {drafts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">{p.rollNo}</td>
                <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                  {p.studentName}
                </td>
                {OFFICIAL_SUBJECTS.map((sub) => {
                  const entry = p.academicMarks.find(
                    (m) => m.examCode === selectedExam && m.subjectCode === sub.code
                  )
                  const max = getMaxMarks(examConfigs, selectedExam, sub.code as SubjectCode)
                  return (
                    <td key={sub.code} className="px-2 py-1.5 text-center">
                      <input
                        type="number"
                        min={0}
                        max={max}
                        step="0.5"
                        value={entry?.marksObtained ?? ''}
                        onChange={(e) =>
                          handleMarkChange(p.id, sub.code as SubjectCode, e.target.value)
                        }
                        aria-label={`${p.studentName} ${sub.name} ${selectedExam}`}
                        className="h-8 w-16 rounded-lg border border-slate-200/90 bg-white/90 px-2 text-center text-xs tabular-nums focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
