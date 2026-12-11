import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GlassCard } from '@/components/ui/GlassCard'
import {
  OFFICIAL_EXAMS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type ExamConfiguration,
  type Institution,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'
import {
  calculateBehaviourAverage,
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
  calculateSubjectPercentage,
  getMaxMarks,
} from '@/utils/calculations'

export function StudentPerformanceMatrix({
  portfolios,
  examConfigs,
  institution,
}: {
  portfolios: StudentPortfolio[]
  examConfigs: ExamConfiguration[]
  institution: Institution
}) {
  const [selectedExam, setSelectedExam] = useState<'all' | ExamCode>('all')
  const [sortBy, setSortBy] = useState<'roll' | 'name' | 'avg'>('roll')

  const sorted = [...portfolios].sort((a, b) => {
    if (sortBy === 'name') return a.studentName.localeCompare(b.studentName)
    if (sortBy === 'avg') {
      const avgA = calculateStudentAcademicAverage(a, examConfigs) ?? -1
      const avgB = calculateStudentAcademicAverage(b, examConfigs) ?? -1
      return avgB - avgA
    }
    return a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  })

  return (
    <GlassCard padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-700/80">
        <div>
          <h3 className="font-heading text-base font-semibold text-slate-900 dark:text-slate-100">
            Student Performance Matrix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Class-wide analytical overview (separate from official ten-section portfolio).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value as 'all' | ExamCode)}
            aria-label="Select examination period"
            className="h-8 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 text-xs font-medium dark:border-slate-700/80 dark:bg-slate-900/80"
          >
            <option value="all">All Exams (Normalized %)</option>
            {OFFICIAL_EXAMS.map((exam) => (
              <option key={exam.code} value={exam.code}>
                {exam.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'roll' | 'name' | 'avg')}
            aria-label="Sort matrix"
            className="h-8 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 text-xs font-medium dark:border-slate-700/80 dark:bg-slate-900/80"
          >
            <option value="roll">Sort: Roll No.</option>
            <option value="name">Sort: Name</option>
            <option value="avg">Sort: Academic Avg</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-300">
              <th className="px-3 py-2.5">Roll</th>
              <th className="px-3 py-2.5">Student Name</th>
              {OFFICIAL_SUBJECTS.map((s) => (
                <th key={s.code} className="px-3 py-2.5 text-right">
                  {s.name}
                </th>
              ))}
              <th className="px-3 py-2.5 text-right">Academic Avg</th>
              <th className="px-3 py-2.5 text-right">Behaviour</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
            {sorted.map((p) => {
              const academicAvg = calculateStudentAcademicAverage(p, examConfigs)
              const behaviour = calculateBehaviourAverage(p)
              const comp = calculatePortfolioCompletion(p, examConfigs, institution)

              return (
                <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2.5 font-mono text-slate-500 tabular-nums">{p.rollNo}</td>
                  <td className="px-3 py-2.5 font-medium">
                    <Link
                      to={`/teacher/students/${p.id}/portfolio`}
                      className="text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {p.studentName}
                    </Link>
                  </td>
                  {OFFICIAL_SUBJECTS.map((sub) => {
                    if (selectedExam === 'all') {
                      const res = calculateSubjectPercentage(p, sub.code as SubjectCode, examConfigs)
                      return (
                        <td key={sub.code} className="px-3 py-2.5 text-right tabular-nums">
                          {res.percentage !== null ? `${res.percentage.toFixed(0)}%` : '—'}
                        </td>
                      )
                    }
                    const entry = p.academicMarks.find(
                      (m) => m.examCode === selectedExam && m.subjectCode === sub.code
                    )
                    const max = getMaxMarks(examConfigs, selectedExam, sub.code as SubjectCode)
                    return (
                      <td key={sub.code} className="px-3 py-2.5 text-right tabular-nums">
                        {entry?.status === 'absent'
                          ? 'AB'
                          : entry?.status === 'not_applicable'
                            ? 'N/A'
                            : entry?.marksObtained !== null && entry?.marksObtained !== undefined
                              ? `${entry.marksObtained}/${max}`
                              : '—'}
                      </td>
                    )
                  })}
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                    {academicAvg !== null ? `${academicAvg.toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {behaviour.average !== null ? `${behaviour.average.toFixed(1)}/10` : '—'}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {comp.overallStatus}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
