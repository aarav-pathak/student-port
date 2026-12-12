import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Download, Eye, Save } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout } from '@/components/layouts/DashboardLayout'
import { AcademicMarksTable } from '@/components/portfolio/AcademicMarksTable'
import { BehaviourDevelopmentTable } from '@/components/portfolio/BehaviourDevelopmentTable'
import { MonthlyProgressTable } from '@/components/portfolio/MonthlyProgressTable'
import { MonthlyRemarksEditor } from '@/components/portfolio/MonthlyRemarksEditor'
import { OverallProgressEditor } from '@/components/portfolio/OverallProgressEditor'
import { ParentFeedbackEditor } from '@/components/portfolio/ParentFeedbackEditor'
import { PortfolioCompletionRing } from '@/components/portfolio/PortfolioCompletionRing'
import { PortfolioSection } from '@/components/portfolio/PortfolioSection'
import { PortfolioSectionNavigator } from '@/components/portfolio/PortfolioSectionNavigator'
import { SkillDevelopmentTable } from '@/components/portfolio/SkillDevelopmentTable'
import { PortfolioNoteEditor } from '@/components/portfolio/PortfolioNoteEditor'
import { ReportPreview } from '@/components/reports/ReportPreview'
import { AutosaveIndicator, type SaveStatus } from '@/components/shared/AutosaveIndicator'
import { ErrorState } from '@/components/ui/ErrorState'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton'
import { useAuth } from '@/context/AuthContext'
import { findPortfolioRouteIndex, formatClassLabel, getInitials, joinPortfolioNotes } from '@/lib/utils'
import { dataService } from '@/services/dataService'
import { downloadIndividualPortfolioPdf } from '@/services/pdfOfficial'
import { OFFICIAL_SECTIONS, type StudentPortfolio } from '@/types/domain'
import { calculatePortfolioCompletion } from '@/utils/calculations'

export function StudentPortfolioPage() {
  const { studentId } = useParams<{ studentId: string }>()
  const { user } = useAuth()
  const readOnly = user?.role === 'administrator'
  const queryClient = useQueryClient()

  const [activeSection, setActiveSection] = useState<number>(1)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [draft, setDraft] = useState<StudentPortfolio | null>(null)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const autosaveTimer = useRef<number | null>(null)

  const { data: portfolios = [], isLoading } = useQuery({
    queryKey: ['portfolios', user?.id],
    queryFn: () => dataService.getAuthorizedPortfolios(user!),
    enabled: Boolean(user),
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  })

  const { data: examConfigs = [] } = useQuery({
    queryKey: ['exam-configs'],
    queryFn: () => dataService.getExamConfigs(),
    refetchOnMount: 'always',
  })

  const { data: institution } = useQuery({
    queryKey: ['institution'],
    queryFn: () => dataService.getInstitution(),
  })

  const { data: session } = useQuery({
    queryKey: ['active-session'],
    queryFn: () => dataService.getActiveSession(),
  })

  const { data: sections = [] } = useQuery({
    queryKey: ['sections'],
    queryFn: () => dataService.getSections(),
  })

  const sortedPortfolios = useMemo(
    () =>
      [...portfolios].sort((a, b) =>
        a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
      ),
    [portfolios]
  )

  const loadedPortfolio = sortedPortfolios[findPortfolioRouteIndex(sortedPortfolios, studentId)] ?? null

  useEffect(() => {
    if (!loadedPortfolio) return
    if (draft?.id !== loadedPortfolio.id) {
      setDraft(loadedPortfolio)
      setSaveStatus('idle')
      setSaveError(null)
    } else if (
      loadedPortfolio.version > draft.version &&
      (saveStatus === 'idle' || saveStatus === 'saved')
    ) {
      setDraft(loadedPortfolio)
    }
  }, [draft?.id, draft?.version, loadedPortfolio, saveStatus])

  const persistDraft = useCallback(
    async (toSave: StudentPortfolio) => {
      if (!user || readOnly) return
      setSaveStatus('saving')
      setSaveError(null)
      try {
        const saved = await dataService.savePortfolio(toSave, user)
        setDraft(saved)
        setSaveStatus('saved')
        await queryClient.invalidateQueries({ queryKey: ['portfolios'] })
      } catch (err) {
        setSaveStatus('error')
        setSaveError(err instanceof Error ? err.message : 'Save failed')
      }
    },
    [user, queryClient, readOnly]
  )

  const updateDraft = useCallback(
    (updater: (prev: StudentPortfolio) => StudentPortfolio) => {
      setDraft((prev) => {
        if (readOnly) return prev
        if (!prev) return prev
        const next = updater(prev)
        setSaveStatus('dirty')
        if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
        autosaveTimer.current = window.setTimeout(() => {
          void persistDraft(next)
        }, 1200)
        return next
      })
    },
    [persistDraft, readOnly]
  )

  useEffect(() => {
    return () => {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current)
    }
  }, [])

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (saveStatus === 'dirty' || saveStatus === 'saving') {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [saveStatus])

  if (isLoading || !institution) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={8} />
      </DashboardLayout>
    )
  }

  if (!draft) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Student portfolio not found"
          message="You may not have authorization for this class, or the student record does not exist."
        />
      </DashboardLayout>
    )
  }

  const sessionName = session?.name ?? '2026–27'
  const completion = calculatePortfolioCompletion(draft, examConfigs, institution)
  const classSections = sections.filter((s) => s.classId === draft.classId)

  const jumpToSection = (num: number) => {
    setActiveSection(num)
    const el = document.getElementById(`section-${num}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to={`/teacher/students/${draft.id}/analytics`}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <ArrowLeft size={15} strokeWidth={1.5} />
            Student Dashboard
          </Link>

          {readOnly ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">View-only report</span>
          ) : (
            <AutosaveIndicator status={saveStatus} errorMessage={saveError} />
          )}
        </div>

        {/* Clean Header (action buttons moved to bottom bar) */}
        <GlassCard padding="md" className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-heading text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
              {getInitials(draft.studentName)}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-heading text-lg font-semibold text-slate-900 dark:text-slate-100">
                {draft.studentName}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">Roll No. {draft.rollNo}</span>
                <span>{formatClassLabel(draft.className, draft.sectionName)}</span>
                <span>Teacher: {draft.classTeacherName}</span>
                <span>{sessionName}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-xl bg-slate-100/80 px-2.5 py-1.5 dark:bg-slate-800/70">
            <PortfolioCompletionRing percentage={completion.currentCompletionPct} size={36} />
            <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-300">
              {completion.overallStatus}
            </span>
          </div>
        </GlassCard>

        {/* Quick Mobile Section Jump Select */}
        <div className="lg:hidden">
          <select
            value={activeSection}
            onChange={(e) => jumpToSection(Number(e.target.value))}
            aria-label="Jump to portfolio section"
            className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/95 px-3 text-sm font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {OFFICIAL_SECTIONS.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.title}
              </option>
            ))}
          </select>
        </div>

        {/* Exact 10 Prescribed Sections */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
          <aside>
            <PortfolioSectionNavigator
              sectionStatuses={completion.sectionStatuses}
              activeSection={activeSection}
              onSelectSection={jumpToSection}
            />
          </aside>

          <fieldset disabled={readOnly} className="m-0 min-w-0 border-0 p-0">
          <div className="space-y-5">
            {/* SECTION 1 — Student's Personal Information */}
            <PortfolioSection
              sectionNumber={1}
              title={OFFICIAL_SECTIONS[0].title}
              status={completion.sectionStatuses[1]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Student’s Name *
                  </label>
                  <input
                    type="text"
                    value={draft.studentName}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, studentName: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Father’s/Mother’s Name
                  </label>
                  <input
                    type="text"
                    value={draft.parentName}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, parentName: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Admission No.
                  </label>
                  <input
                    type="text"
                    value={draft.admissionNo ?? ''}
                    onChange={(e) => updateDraft((p) => ({ ...p, admissionNo: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-500">Class</label>
                  <input
                    type="text"
                    disabled
                    value={draft.className}
                    className="h-10 w-full rounded-lg border border-slate-200/70 bg-slate-100 px-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400"
                  />
                </div>

                {classSections.length > 0 && <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Section
                  </label>
                  <select
                    value={draft.sectionId ?? ''}
                    onChange={(e) => {
                      const sec = classSections.find((s) => s.id === e.target.value)
                      updateDraft((p) => ({
                        ...p,
                        sectionId: e.target.value || null,
                        sectionName: sec?.name ?? p.sectionName,
                      }))
                    }}
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {classSections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.name}
                      </option>
                    ))}
                  </select>
                </div>}

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Roll No. *
                  </label>
                  <input
                    type="text"
                    value={draft.rollNo}
                    onChange={(e) => updateDraft((p) => ({ ...p, rollNo: e.target.value }))}
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    max={new Date().toISOString().split('T')[0]}
                    value={draft.dateOfBirth}
                    onChange={(e) =>
                      updateDraft((p) => ({ ...p, dateOfBirth: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-500">
                    Class Teacher
                  </label>
                  <input
                    type="text"
                    disabled
                    value={draft.classTeacherName}
                    className="h-10 w-full rounded-lg border border-slate-200/70 bg-slate-100 px-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-400"
                  />
                </div>
              </div>
            </PortfolioSection>

            {/* SECTION 2 — Academic Progress Record */}
            <PortfolioSection
              sectionNumber={2}
              title={OFFICIAL_SECTIONS[1].title}
              status={completion.sectionStatuses[2]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <AcademicMarksTable
                marks={draft.academicMarks}
                grades={draft.academicGrades ?? []}
                examConfigs={examConfigs}
                onChange={(nextMarks) =>
                  updateDraft((p) => ({ ...p, academicMarks: nextMarks }))
                }
                onGradesChange={(nextGrades) =>
                  updateDraft((p) => ({ ...p, academicGrades: nextGrades }))
                }
              />
            </PortfolioSection>

            {/* SECTION 3 — Monthly Progress Tracker */}
            <PortfolioSection
              sectionNumber={3}
              title={OFFICIAL_SECTIONS[2].title}
              status={completion.sectionStatuses[3]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <MonthlyProgressTable
                entries={draft.monthlyProgress}
                onChange={(nextMonthly) =>
                  updateDraft((p) => ({ ...p, monthlyProgress: nextMonthly }))
                }
              />
            </PortfolioSection>

            {/* SECTION 4 — Skill Development */}
            <PortfolioSection
              sectionNumber={4}
              title={OFFICIAL_SECTIONS[3].title}
              status={completion.sectionStatuses[4]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <SkillDevelopmentTable
                skills={draft.skills}
                onChange={(nextSkills) => updateDraft((p) => ({ ...p, skills: nextSkills }))}
              />
            </PortfolioSection>

            {/* SECTION 5 — Behaviour & Personality Development */}
            <PortfolioSection
              sectionNumber={5}
              title={OFFICIAL_SECTIONS[4].title}
              status={completion.sectionStatuses[5]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <BehaviourDevelopmentTable
                entries={draft.behaviour}
                onChange={(nextBehaviour) =>
                  updateDraft((p) => ({ ...p, behaviour: nextBehaviour }))
                }
              />
            </PortfolioSection>

            {/* SECTION 6 — Student's Strengths */}
            <PortfolioSection
              sectionNumber={6}
              title={OFFICIAL_SECTIONS[5].title}
              status={completion.sectionStatuses[6]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <PortfolioNoteEditor
                label="Strength"
                value={joinPortfolioNotes(draft.strengths)}
                onChange={(nextStrengths) =>
                  updateDraft((p) => ({ ...p, strengths: [nextStrengths, '', ''] }))
                }
              />
            </PortfolioSection>

            {/* SECTION 7 — Areas Requiring Improvement */}
            <PortfolioSection
              sectionNumber={7}
              title={OFFICIAL_SECTIONS[6].title}
              status={completion.sectionStatuses[7]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <PortfolioNoteEditor
                label="Area for improvement"
                value={joinPortfolioNotes(draft.improvementAreas)}
                onChange={(nextImprovements) =>
                  updateDraft((p) => ({ ...p, improvementAreas: [nextImprovements, '', ''] }))
                }
              />
            </PortfolioSection>

            {/* SECTION 8 — Teacher's Monthly Remarks */}
            <PortfolioSection
              sectionNumber={8}
              title={OFFICIAL_SECTIONS[7].title}
              status={completion.sectionStatuses[8]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <MonthlyRemarksEditor
                remarks={draft.teacherMonthlyRemarks}
                onChange={(nextRemarks) =>
                  updateDraft((p) => ({ ...p, teacherMonthlyRemarks: nextRemarks }))
                }
              />
            </PortfolioSection>

            {/* SECTION 9 — Parent's Feedback */}
            <PortfolioSection
              sectionNumber={9}
              title={OFFICIAL_SECTIONS[8].title}
              status={completion.sectionStatuses[9]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <ParentFeedbackEditor
                feedback={draft.parentFeedback}
                teacherName={draft.classTeacherName}
                onChange={(nextFeedback) =>
                  updateDraft((p) => ({ ...p, parentFeedback: nextFeedback }))
                }
              />
            </PortfolioSection>

            {/* SECTION 10 — Overall Progress & Achievement */}
            <PortfolioSection
              sectionNumber={10}
              title={OFFICIAL_SECTIONS[9].title}
              status={completion.sectionStatuses[10]}
              onSaveSection={!readOnly ? () => void persistDraft(draft) : undefined}
            >
              <OverallProgressEditor
                portfolio={draft}
                examConfigs={examConfigs}
                value={draft.overallProgress}
                onChange={(nextOverall) =>
                  updateDraft((p) => ({ ...p, overallProgress: nextOverall }))
                }
              />
            </PortfolioSection>
          </div>
          </fieldset>
        </div>

        {/* Bottom Action Bar (Preview, Download, Save Changes) */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
          <GlassButton size="md" variant="secondary" onClick={() => setPreviewOpen(true)}>
            <Eye size={15} strokeWidth={1.5} />
            Preview Report
          </GlassButton>
          <GlassButton
            size="md"
            variant="secondary"
            onClick={() => downloadIndividualPortfolioPdf(draft, sessionName)}
          >
            <Download size={15} strokeWidth={1.5} />
            Download Report
          </GlassButton>
          {!readOnly && (
            <GlassButton size="md" variant="primary" onClick={() => void persistDraft(draft)}>
              <Save size={15} strokeWidth={1.5} />
              Save Changes
            </GlassButton>
          )}
        </div>
      </div>

      <ReportPreview
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        portfolio={draft}
        onDownload={() => downloadIndividualPortfolioPdf(draft, sessionName)}
      />
    </DashboardLayout>
  )
}
