import { CheckCircle2, Clock } from 'lucide-react'
import { OFFICIAL_MONTHS, type MonthCode, type MonthlyProgressEntry } from '@/types/domain'
import { isMonthDue } from '@/utils/calculations'

export function MonthlyProgressTable({
  entries,
  onChange,
}: {
  entries: MonthlyProgressEntry[]
  onChange: (next: MonthlyProgressEntry[]) => void
}) {
  const updateMonth = (
    monthCode: MonthCode,
    field: 'academicProgress' | 'remarks',
    value: string
  ) => {
    const exists = entries.some((e) => e.monthCode === monthCode)
    const next = exists
      ? entries.map((e) =>
          e.monthCode === monthCode
            ? { ...e, [field]: value, updatedAt: new Date().toISOString() }
            : e
        )
      : [
          ...entries,
          {
            monthCode,
            academicProgress: field === 'academicProgress' ? value : '',
            remarks: field === 'remarks' ? value : '',
            updatedAt: new Date().toISOString(),
          },
        ]
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-700/80">
        <table className="block w-full text-left text-sm sm:table">
          <thead className="sr-only sm:not-sr-only sm:table-header-group">
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200">
              <th className="w-36 px-4 py-3">Month</th>
              <th className="px-4 py-3">Academic Progress</th>
              <th className="px-4 py-3">Remarks</th>
            </tr>
          </thead>
          <tbody className="block divide-y divide-slate-200/70 dark:divide-slate-800 sm:table-row-group">
            {OFFICIAL_MONTHS.map((month) => {
              const rec = entries.find((e) => e.monthCode === month.code) ?? {
                monthCode: month.code,
                academicProgress: '',
                remarks: '',
              }
              const completed = Boolean(rec.academicProgress.trim() || rec.remarks.trim())
              const due = isMonthDue(month.code)

              return (
                <tr key={month.code} className="block px-4 py-3 align-top hover:bg-slate-50/40 dark:hover:bg-slate-800/20 sm:table-row sm:p-0">
                  <td className="block pb-2 sm:table-cell sm:px-4 sm:py-3">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{month.name}</div>
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px]">
                      {completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={12} strokeWidth={1.5} />
                          Recorded
                        </span>
                      ) : due ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <Clock size={12} strokeWidth={1.5} />
                          Pending
                        </span>
                      ) : (
                        <span className="text-slate-400">Upcoming</span>
                      )}
                    </div>
                  </td>
                  <td className="block py-2 sm:table-cell sm:px-3">
                    <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden" aria-hidden="true">Academic progress</span>
                    <textarea
                      rows={2}
                      value={rec.academicProgress}
                      onChange={(e) => updateMonth(month.code, 'academicProgress', e.target.value)}
                      aria-label={`${month.name} Academic Progress`}
                      className="w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="block py-2 sm:table-cell sm:px-3">
                    <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden" aria-hidden="true">Remarks</span>
                    <textarea
                      rows={2}
                      value={rec.remarks}
                      onChange={(e) => updateMonth(month.code, 'remarks', e.target.value)}
                      aria-label={`${month.name} Remarks`}
                      className="w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
