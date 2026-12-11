import { useState } from 'react'
import { formatDateDisplay } from '@/lib/utils'
import {
  OFFICIAL_MONTHS,
  type MonthCode,
  type TeacherMonthlyRemarkEntry,
} from '@/types/domain'

export function MonthlyRemarksEditor({
  remarks,
  onChange,
}: {
  remarks: TeacherMonthlyRemarkEntry[]
  onChange: (next: TeacherMonthlyRemarkEntry[]) => void
}) {
  const [selectedMonth, setSelectedMonth] = useState<MonthCode>('december')
  const currentRemark = remarks.find((r) => r.monthCode === selectedMonth)?.remark ?? ''

  const handleUpdate = (val: string) => {
    const now = new Date().toISOString()
    const exists = remarks.some((r) => r.monthCode === selectedMonth)
    const next = exists
      ? remarks.map((r) =>
          r.monthCode === selectedMonth ? { ...r, remark: val, updatedAt: now } : r
        )
      : [...remarks, { monthCode: selectedMonth, remark: val, updatedAt: now }]
    onChange(next)
  }

  const orderedHistory = OFFICIAL_MONTHS.map((m) => ({
    month: m,
    entry: remarks.find((r) => r.monthCode === m.code),
  })).filter((item) => item.entry && item.entry.remark.trim().length > 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Select Month:
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value as MonthCode)}
            className="ml-2 h-9 rounded-xl border border-slate-200/80 bg-white/90 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {OFFICIAL_MONTHS.map((m) => (
              <option key={m.code} value={m.code}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <textarea
        rows={3}
        value={currentRemark}
        onChange={(e) => handleUpdate(e.target.value)}
        aria-label="Teacher's Monthly Remark"
        className="w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />

      {orderedHistory.length > 0 && (
        <div className="space-y-2 rounded-xl bg-slate-100/70 p-3 dark:bg-slate-800/50">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Saved Monthly Remarks History
          </div>
          <div className="space-y-2">
            {orderedHistory.map(({ month, entry }) => (
              <div
                key={month.code}
                className="rounded-lg border border-slate-200/70 bg-white/80 px-3 py-2 text-xs dark:border-slate-700/70 dark:bg-slate-900/70"
              >
                <div className="flex items-center justify-between font-medium text-slate-800 dark:text-slate-200">
                  <span>{month.name}</span>
                  <span className="text-[11px] text-slate-400">
                    {formatDateDisplay(entry?.updatedAt)}
                  </span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">{entry?.remark}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
