import { cn } from '@/lib/utils'
import { describeBehaviourRating } from '@/types/domain'

export function BehaviourRatingInput({
  parameterName,
  value,
  onChange,
}: {
  parameterName: string
  value: number | null
  onChange: (rating: number | null) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label={parameterName}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
          const active = value === num
          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${parameterName} ${num} out of 10`}
              onClick={() => onChange(active ? null : num)}
              className={cn(
                'h-8 w-8 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer',
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-200 bg-white/80 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              )}
            >
              {num}
            </button>
          )
        })}
      </div>

      <div className="min-w-[110px] text-right text-xs">
        {value !== null ? (
          <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {value}/10{' '}
            <span className="font-normal text-slate-500 dark:text-slate-400">
              · {describeBehaviourRating(value)}
            </span>
          </span>
        ) : (
          <span className="text-slate-400">Not rated</span>
        )}
      </div>
    </div>
  )
}
