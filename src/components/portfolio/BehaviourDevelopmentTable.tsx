import { useState } from 'react'
import { HelpCircle } from 'lucide-react'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  type BehaviourCode,
  type BehaviourDevelopmentEntry,
} from '@/types/domain'
import { BehaviourRatingInput } from './BehaviourRatingInput'

export function BehaviourDevelopmentTable({
  entries,
  onChange,
}: {
  entries: BehaviourDevelopmentEntry[]
  onChange: (next: BehaviourDevelopmentEntry[]) => void
}) {
  const [openHelp, setOpenHelp] = useState<string | null>(null)

  const handleRating = (parameterCode: BehaviourCode, rating: number | null) => {
    const exists = entries.some((e) => e.parameterCode === parameterCode)
    const next = exists
      ? entries.map((e) =>
          e.parameterCode === parameterCode
            ? { ...e, rating, updatedAt: new Date().toISOString() }
            : e
        )
      : [...entries, { parameterCode, rating, updatedAt: new Date().toISOString() }]
    onChange(next)
  }

  return (
    <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 dark:divide-slate-800 dark:border-slate-700/80">
      {OFFICIAL_BEHAVIOUR_PARAMETERS.map((param) => {
        const current = entries.find((e) => e.parameterCode === param.code)?.rating ?? null
        const isOpen = openHelp === param.code

        return (
          <div key={param.code} className="p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {param.name}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenHelp(isOpen ? null : param.code)}
                  aria-label={`Guidance for ${param.name}`}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <HelpCircle size={14} strokeWidth={1.5} />
                </button>
              </div>

              <BehaviourRatingInput
                parameterName={param.name}
                value={current}
                onChange={(r) => handleRating(param.code, r)}
              />
            </div>

            {isOpen && (
              <div className="mt-2 rounded-lg bg-slate-100/80 p-2.5 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                <p>{param.description}</p>
                <p className="mt-1 text-slate-500 dark:text-slate-400">Example: {param.example}</p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
