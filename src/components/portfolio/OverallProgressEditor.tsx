import { FileText } from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import type {
  ExamConfiguration,
  OverallProgressRecord,
  StudentPortfolio,
} from '@/types/domain'
import { generateOverallProgressDraft } from '@/utils/summaries'

export function OverallProgressEditor({
  portfolio,
  examConfigs,
  value,
  onChange,
}: {
  portfolio: StudentPortfolio
  examConfigs: ExamConfiguration[]
  value: OverallProgressRecord
  onChange: (next: OverallProgressRecord) => void
}) {
  const applyDraft = (field: 'beginningOfSession' | 'midSessionProgress' | 'endOfSessionProgress', stage: 'beginning' | 'mid' | 'end') => {
    const draft = generateOverallProgressDraft(portfolio, examConfigs, stage)
    onChange({
      ...value,
      [field]: draft,
      updatedAt: new Date().toISOString(),
    })
  }

  const fields: Array<{
    key: 'beginningOfSession' | 'midSessionProgress' | 'endOfSessionProgress'
    stage: 'beginning' | 'mid' | 'end'
    label: string
  }> = [
    {
      key: 'beginningOfSession',
      stage: 'beginning',
      label: 'Beginning of Session',
    },
    {
      key: 'midSessionProgress',
      stage: 'mid',
      label: 'Mid-Session Progress',
    },
    {
      key: 'endOfSessionProgress',
      stage: 'end',
      label: 'End of Session Progress',
    },
  ]

  return (
    <div className="space-y-4">
      {fields.map((f) => (
        <div key={f.key}>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {f.label}
            </label>
            <GlassButton
              size="sm"
              variant="ghost"
              onClick={() => applyDraft(f.key, f.stage)}
              title="Generate factual draft from recorded marks and ratings for teacher review"
            >
              <FileText size={13} strokeWidth={1.5} />
              Insert Factual Draft
            </GlassButton>
          </div>
          <textarea
            rows={2}
            value={value[f.key]}
            onChange={(e) =>
              onChange({ ...value, [f.key]: e.target.value, updatedAt: new Date().toISOString() })
            }
            className="w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      ))}

      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-4 text-sm font-medium text-slate-700 dark:border-slate-700/80 dark:text-slate-300 sm:grid-cols-2">
        <div>Teacher’s Signature: ______________________</div>
        <div>Parent’s Signature: ______________________</div>
      </div>
    </div>
  )
}
