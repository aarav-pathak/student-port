import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Save } from 'lucide-react'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { BulkMarksEditor } from '@/components/students/BulkMarksEditor'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { dataService } from '@/services/dataService'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  SKILL_CATEGORIES,
  type BehaviourCode,
  type MonthCode,
  type SkillCode,
  type SkillRating,
  type StudentPortfolio,
} from '@/types/domain'

export function AcademicProgressPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
  })

  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
  })

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Bulk Academic Marks Entry
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            Enter examination marks across all students in your assigned class.
          </p>
        </div>

        <BulkMarksEditor
          portfolios={portfolios}
          examConfigs={examConfigs}
          onSaveBulk={async (updated) => {
            if (!user) return
            await dataService.bulkSavePortfolios(updated, user)
            await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
          }}
        />
      </div>
    </DashboardLayout>
  )
}

export function MonthlyProgressPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [selectedMonth, setSelectedMonth] = useState<MonthCode>('november')
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<StudentPortfolio[] | null>(null)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
  })

  const activeList =
    drafts ??
    [...portfolios].sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))

  const updateRow = (
    portfolioId: string,
    field: 'academicProgress' | 'remarks',
    val: string
  ) => {
    setSavedMsg(null)
    setDrafts(
      activeList.map((p) => {
        if (p.id !== portfolioId) return p
        const existing = p.monthlyProgress.find((m) => m.monthCode === selectedMonth)
        const nextMonthly = existing
          ? p.monthlyProgress.map((m) => m === existing ? { ...m, [field]: val } : m)
          : [...p.monthlyProgress, { monthCode: selectedMonth, academicProgress: '', remarks: '', [field]: val }]
        return { ...p, monthlyProgress: nextMonthly }
      })
    )
  }

  const handleSave = async () => {
    if (!user) return
    await dataService.bulkSavePortfolios(activeList, user)
    await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
    setSavedMsg('Saved monthly progress updates.')
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Bulk Monthly Progress Entry
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Record academic progress and remarks from November through October.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value as MonthCode)}
              className="h-9 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {OFFICIAL_MONTHS.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.name}
                </option>
              ))}
            </select>
            <GlassButton variant="primary" size="sm" onClick={handleSave}>
              <Save size={14} strokeWidth={1.5} />
              Save Month
            </GlassButton>
          </div>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={14} strokeWidth={1.5} />
            {savedMsg}
          </div>
        )}

        <GlassCard padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800/50">
                <th className="px-3 py-2.5">Roll</th>
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Academic Progress</th>
                <th className="px-3 py-2.5">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {activeList.map((p) => {
                const entry = p.monthlyProgress.find((m) => m.monthCode === selectedMonth)
                return (
                  <tr key={p.id}>
                    <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">{p.rollNo}</td>
                    <td className="px-3 py-2 font-medium">{p.studentName}</td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={entry?.academicProgress ?? ''}
                        onChange={(e) => updateRow(p.id, 'academicProgress', e.target.value)}
                        className="h-8 w-full min-w-[200px] rounded-lg border border-slate-200/90 bg-white/90 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={entry?.remarks ?? ''}
                        onChange={(e) => updateRow(p.id, 'remarks', e.target.value)}
                        className="h-8 w-full min-w-[200px] rounded-lg border border-slate-200/90 bg-white/90 px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}

export function SkillDevelopmentPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [drafts, setDrafts] = useState<StudentPortfolio[] | null>(null)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
  })

  const activeList =
    drafts ??
    [...portfolios].sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))

  const updateSkill = (portfolioId: string, skillCode: SkillCode, rating: SkillRating | '') => {
    setSavedMsg(null)
    setDrafts(
      activeList.map((p) => {
        if (p.id !== portfolioId) return p
        const nextSkills = p.skills.map((s) =>
          s.skillCode === skillCode ? { ...s, rating: rating || null } : s
        )
        return { ...p, skills: nextSkills }
      })
    )
  }

  const handleSave = async () => {
    if (!user) return
    await dataService.bulkSavePortfolios(activeList, user)
    await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
    setSavedMsg('Saved skill evaluations.')
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Bulk Skill Development
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Evaluate the six prescribed skills for all students in your class.
            </p>
          </div>
          <GlassButton variant="primary" size="sm" onClick={handleSave}>
            <Save size={14} strokeWidth={1.5} />
            Save All Skills
          </GlassButton>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={14} strokeWidth={1.5} />
            {savedMsg}
          </div>
        )}

        <GlassCard padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800/50">
                <th className="px-3 py-2.5">Roll</th>
                <th className="px-3 py-2.5">Student</th>
                {OFFICIAL_SKILLS.map((s) => (
                  <th key={s.code} className="px-2 py-2.5">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {activeList.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">{p.rollNo}</td>
                  <td className="px-3 py-2 font-medium">{p.studentName}</td>
                  {OFFICIAL_SKILLS.map((skill) => {
                    const val = p.skills.find((s) => s.skillCode === skill.code)?.rating ?? ''
                    return (
                      <td key={skill.code} className="px-2 py-1.5">
                        <select
                          value={val}
                          onChange={(e) =>
                            updateSkill(p.id, skill.code, e.target.value as SkillRating | '')
                          }
                          className="h-8 rounded-lg border border-slate-200/90 bg-white/90 px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">—</option>
                          {SKILL_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}

export function BehaviourDevelopmentPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [drafts, setDrafts] = useState<StudentPortfolio[] | null>(null)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
  })

  const activeList =
    drafts ??
    [...portfolios].sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))

  const updateRating = (portfolioId: string, paramCode: BehaviourCode, raw: string) => {
    setSavedMsg(null)
    const parsed = raw === '' ? null : Number(raw)
    setDrafts(
      activeList.map((p) => {
        if (p.id !== portfolioId) return p
        const nextBehaviour = p.behaviour.map((b) =>
          b.parameterCode === paramCode ? { ...b, rating: parsed } : b
        )
        return { ...p, behaviour: nextBehaviour }
      })
    )
  }

  const handleSave = async () => {
    if (!user) return
    await dataService.bulkSavePortfolios(activeList, user)
    await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
    setSavedMsg('Saved behaviour ratings.')
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Bulk Behaviour &amp; Personality Ratings
            </h1>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Rate the seven behaviour parameters (1–10) across your class.
            </p>
          </div>
          <GlassButton variant="primary" size="sm" onClick={handleSave}>
            <Save size={14} strokeWidth={1.5} />
            Save All Ratings
          </GlassButton>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={14} strokeWidth={1.5} />
            {savedMsg}
          </div>
        )}

        <GlassCard padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-700/80 dark:bg-slate-800/50">
                <th className="px-3 py-2.5">Roll</th>
                <th className="px-3 py-2.5">Student</th>
                {OFFICIAL_BEHAVIOUR_PARAMETERS.map((b) => (
                  <th key={b.code} className="px-2 py-2.5 text-center">
                    {b.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              {activeList.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">{p.rollNo}</td>
                  <td className="px-3 py-2 font-medium">{p.studentName}</td>
                  {OFFICIAL_BEHAVIOUR_PARAMETERS.map((param) => {
                    const val = p.behaviour.find((b) => b.parameterCode === param.code)?.rating ?? ''
                    return (
                      <td key={param.code} className="px-2 py-1.5 text-center">
                        <select
                          value={val}
                          onChange={(e) => updateRating(p.id, param.code, e.target.value)}
                          className="h-8 w-14 rounded-lg border border-slate-200/90 bg-white/90 px-1 text-center text-xs tabular-nums dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">—</option>
                          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      </div>
    </DashboardLayout>
  )
}
