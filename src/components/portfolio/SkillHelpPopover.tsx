import { useState } from 'react'
import { HelpCircle } from 'lucide-react'
import type { SkillDefinition } from '@/types/domain'

export function SkillHelpPopover({ skill }: { skill: SkillDefinition }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Help for ${skill.name}`}
        className="inline-flex items-center justify-center rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
      >
        <HelpCircle size={14} strokeWidth={1.5} />
      </button>

      {open && (
        <div className="mt-2 rounded-xl border border-slate-200 bg-white/95 p-3 text-xs text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-300">
          <p className="font-medium text-slate-900 dark:text-slate-100">{skill.description}</p>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Example: {skill.example}</p>
          <ul className="mt-2 space-y-1 border-t border-slate-200/70 pt-2 dark:border-slate-800">
            <li>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">Excellent:</span>{' '}
              {skill.rubric.Excellent}
            </li>
            <li>
              <span className="font-semibold text-indigo-700 dark:text-indigo-400">Good:</span>{' '}
              {skill.rubric.Good}
            </li>
            <li>
              <span className="font-semibold text-amber-700 dark:text-amber-400">Needs Improvement:</span>{' '}
              {skill.rubric['Needs Improvement']}
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
