import { cn } from '@/lib/utils'
import {
  OFFICIAL_SKILLS,
  SKILL_CATEGORIES,
  type SkillCode,
  type SkillDefinition,
  type SkillDevelopmentEntry,
  type SkillRating,
} from '@/types/domain'
import { SkillHelpPopover } from './SkillHelpPopover'

export function SkillDevelopmentTable({
  skills,
  onChange,
}: {
  skills: SkillDevelopmentEntry[]
  onChange: (next: SkillDevelopmentEntry[]) => void
}) {
  const selectRating = (skillCode: SkillCode, rating: SkillRating) => {
    const exists = skills.some((s) => s.skillCode === skillCode)
    const next = exists
      ? skills.map((s) =>
          s.skillCode === skillCode
            ? { ...s, rating: s.rating === rating ? null : rating, updatedAt: new Date().toISOString() }
            : s
        )
      : [...skills, { skillCode, rating, updatedAt: new Date().toISOString() }]
    onChange(next)
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-700/80">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200">
            <th className="px-4 py-3">Skills</th>
            {SKILL_CATEGORIES.map((cat) => (
              <th key={cat} className="px-3 py-3 text-center">
                {cat}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {OFFICIAL_SKILLS.map((skill) => {
            const current = skills.find((s) => s.skillCode === skill.code)?.rating ?? null
            return (
              <tr key={skill.code} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                <td className="px-4 py-3 align-top">
                  <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                    <span>{skill.name}</span>
                    <SkillHelpPopover skill={skill as unknown as SkillDefinition} />
                  </div>
                </td>
                {SKILL_CATEGORIES.map((cat) => {
                  const selected = current === cat
                  return (
                    <td key={cat} className="px-3 py-3 text-center align-top">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`${skill.name}: ${cat}`}
                        onClick={() => selectRating(skill.code, cat)}
                        className={cn(
                          'inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-colors cursor-pointer',
                          selected
                            ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                            : 'border-slate-300 bg-white/80 text-slate-400 hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-900'
                        )}
                      >
                        {selected ? '✓' : ''}
                      </button>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
