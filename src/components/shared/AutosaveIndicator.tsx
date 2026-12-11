import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

export type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

export function AutosaveIndicator({
  status,
  errorMessage,
}: {
  status: SaveStatus
  errorMessage?: string | null
}) {
  if (status === 'saving') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
        <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
        Saving...
      </span>
    )
  }

  if (status === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
        <AlertCircle size={14} strokeWidth={1.5} />
        {errorMessage || 'Save failed'}
      </span>
    )
  }

  if (status === 'dirty') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        Unsaved changes
      </span>
    )
  }

  if (status === 'saved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 size={14} strokeWidth={1.5} />
        All changes saved
      </span>
    )
  }

  return null
}
