import { formatDateDisplay } from '@/lib/utils'
import type { ParentFeedbackRecord } from '@/types/domain'

export function ParentFeedbackEditor({
  feedback,
  teacherName,
  onChange,
}: {
  feedback: ParentFeedbackRecord
  teacherName: string
  onChange: (next: ParentFeedbackRecord) => void
}) {
  const handleTextChange = (text: string) => {
    onChange({
      ...feedback,
      feedbackText: text,
      sourceType: 'teacher_transcribed',
      recordedByName: teacherName,
      recordedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300">
        Recorded by Class Teacher ({teacherName}) following parent-teacher communication — not directly submitted by a parent account.
      </div>

      <textarea
        rows={3}
        value={feedback.feedbackText}
        onChange={(e) => handleTextChange(e.target.value)}
        aria-label="Parent's Feedback"
        className="w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />

      {feedback.recordedAt && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          Last recorded: {formatDateDisplay(feedback.recordedAt)} by {feedback.recordedByName}
        </div>
      )}
    </div>
  )
}
