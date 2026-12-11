import { Check } from 'lucide-react'

export function PortfolioCompletionRing({
  percentage,
  size = 56,
}: {
  percentage: number
  size?: number
}) {
  const strokeWidth = 5
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, percentage))
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${clamped}% portfolio complete`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-indigo-600 dark:text-indigo-400 transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <span className="absolute text-xs font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
        {clamped === 100 ? <Check size={size * 0.3} strokeWidth={2.6} aria-label="Complete" /> : `${clamped}%`}
      </span>
    </div>
  )
}
