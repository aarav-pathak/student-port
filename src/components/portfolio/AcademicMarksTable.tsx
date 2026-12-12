import { useState } from 'react'
import {
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_SUBJECTS,
  type AcademicGradeEntry,
  type AcademicMarkEntry,
  type ExamCode,
  type ExamConfiguration,
  type MarkStatus,
  type SubjectCode,
} from '@/types/domain'
import { getMaxMarks } from '@/utils/calculations'
import { validateMarkValue } from '@/utils/validation'

export function AcademicMarksTable({
  marks,
  grades,
  examConfigs,
  onChange,
  onGradesChange,
}: {
  marks: AcademicMarkEntry[]
  grades: AcademicGradeEntry[]
  examConfigs: ExamConfiguration[]
  onChange: (nextMarks: AcademicMarkEntry[]) => void
  onGradesChange: (nextGrades: AcademicGradeEntry[]) => void
}) {
  const [cellError, setCellError] = useState<string | null>(null)

  const getEntry = (subjectCode: SubjectCode, examCode: ExamCode): AcademicMarkEntry => {
    return (
      marks.find((m) => m.subjectCode === subjectCode && m.examCode === examCode) ?? {
        subjectCode,
        examCode,
        marksObtained: null,
        status: 'present',
      }
    )
  }

  const updateCell = (
    subjectCode: SubjectCode,
    examCode: ExamCode,
    marksObtained: number | null,
    status: MarkStatus
  ) => {
    const exists = marks.some((m) => m.subjectCode === subjectCode && m.examCode === examCode)
    const updatedEntry: AcademicMarkEntry = {
      subjectCode,
      examCode,
      marksObtained,
      status,
      updatedAt: new Date().toISOString(),
    }
    const next = exists
      ? marks.map((m) =>
          m.subjectCode === subjectCode && m.examCode === examCode ? updatedEntry : m
        )
      : [...marks, updatedEntry]
    onChange(next)
  }

  const handleNumberInput = (
    subjectCode: SubjectCode,
    examCode: ExamCode,
    raw: string
  ) => {
    setCellError(null)
    const maxMarks = getMaxMarks(examConfigs, examCode, subjectCode)
    if (raw.trim() === '') {
      updateCell(subjectCode, examCode, null, 'present')
      return
    }
    const num = Number(raw)
    const check = validateMarkValue(num, maxMarks)
    if (!check.valid) {
      setCellError(`${subjectCode.toUpperCase()} (${examCode.toUpperCase()}): ${check.error}`)
      return
    }
    updateCell(subjectCode, examCode, num, 'present')
  }

  const updateGrade = (subjectCode: AcademicGradeEntry['subjectCode'], examCode: ExamCode, value: string) => {
    const gradeObtained = value ? value as AcademicGradeEntry['gradeObtained'] : null
    const exists = grades.some((grade) => grade.subjectCode === subjectCode && grade.examCode === examCode)
    const updatedEntry: AcademicGradeEntry = {
      subjectCode,
      examCode,
      gradeObtained,
      updatedAt: new Date().toISOString(),
    }
    onGradesChange(exists
      ? grades.map((grade) => grade.subjectCode === subjectCode && grade.examCode === examCode ? updatedEntry : grade)
      : [...grades, updatedEntry])
  }

  return (
    <div className="space-y-3">
      {cellError && (
        <div className="rounded-xl border border-red-500/30 bg-red-50/80 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300">
          {cellError}
        </div>
      )}

      <div
        role="region"
        aria-label="Academic marks by exam"
        tabIndex={0}
        className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/80"
      >
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200">
              <th scope="col" className="sticky left-0 z-10 bg-slate-50 px-3 py-3 dark:bg-slate-800">Subject</th>
              {OFFICIAL_EXAMS.map((exam) => (
                <th key={exam.code} scope="col" className="whitespace-nowrap px-3 py-3 text-center">
                  {exam.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {OFFICIAL_SUBJECTS.map((subject) => (
              <tr key={subject.code} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {subject.name}
                </th>
                {OFFICIAL_EXAMS.map((exam) => {
                  const entry = getEntry(subject.code, exam.code)
                  const maxMarks = getMaxMarks(examConfigs, exam.code, subject.code)
                  const isPresent = entry.status === 'present'

                  return (
                    <td key={exam.code} className="px-2 py-2 text-center">
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={maxMarks}
                          step="0.5"
                          disabled={!isPresent}
                          value={isPresent && entry.marksObtained !== null ? entry.marksObtained : ''}
                          onChange={(e) =>
                            handleNumberInput(subject.code, exam.code, e.target.value)
                          }
                          placeholder={isPresent ? '—' : entry.status === 'absent' ? 'AB' : 'N/A'}
                          aria-label={`${subject.name} ${exam.name} marks`}
                          className="h-9 w-16 rounded-lg border border-slate-200/90 bg-white/90 px-2 text-center text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-800"
                        />
                        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          <span aria-hidden="true">/{maxMarks}</span>
                          <span className="sr-only">out of {maxMarks}</span>
                        </span>
                        <select
                          value={entry.status}
                          onChange={(e) => {
                            const nextStatus = e.target.value as MarkStatus
                            updateCell(
                              subject.code,
                              exam.code,
                              nextStatus === 'present' ? entry.marksObtained : null,
                              nextStatus
                            )
                          }}
                          aria-label={`${subject.name} ${exam.name} attendance status`}
                          className="h-9 rounded-lg border border-slate-200/80 bg-white/70 px-1 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                          <option value="present">P</option>
                          <option value="absent">AB</option>
                          <option value="not_applicable">N/A</option>
                        </select>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
            {OFFICIAL_GRADED_SUBJECTS.map((subject) => (
              <tr key={subject.code} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <th scope="row" className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  {subject.name} (grade)
                </th>
                {OFFICIAL_EXAMS.map((exam) => {
                  const grade = grades.find((entry) => entry.subjectCode === subject.code && entry.examCode === exam.code)?.gradeObtained ?? ''
                  return (
                    <td key={exam.code} className="px-2 py-2 text-center">
                      <select
                        value={grade}
                        onChange={(event) => updateGrade(subject.code, exam.code, event.target.value)}
                        aria-label={`${subject.name} ${exam.name} grade`}
                        className="h-9 w-20 rounded-lg border border-slate-200/90 bg-white/90 px-2 text-center text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        <option value="">—</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                      </select>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Blank means no score recorded. Zero is a score.
      </p>
    </div>
  )
}
