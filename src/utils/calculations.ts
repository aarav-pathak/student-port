import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  type BehaviourCode,
  type ExamCode,
  type ExamConfiguration,
  type Institution,
  type MonthCode,
  type PortfolioCompletionSummary,
  type SectionStatus,
  type SkillCode,
  type SkillRating,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'

export function getMaxMarks(
  examConfigs: ExamConfiguration[],
  examCode: ExamCode,
  subjectCode: SubjectCode
): number {
  const specific = examConfigs.find(
    (c) => c.examCode === examCode && c.subjectCode === subjectCode
  )
  if (specific) return specific.maxMarks

  const general = examConfigs.find(
    (c) => c.examCode === examCode && c.subjectCode === 'all'
  )
  if (general) return general.maxMarks

  const exam = OFFICIAL_EXAMS.find((e) => e.code === examCode)
  return (subjectCode === 'computer' || subjectCode === 'gk'
    ? exam?.computerAndGkMaxMarks
    : exam?.defaultMaxMarks) ?? 100
}

export function isExamDue(
  examConfigs: ExamConfiguration[],
  examCode: ExamCode
): boolean {
  const cfg = examConfigs.find((c) => c.examCode === examCode)
  if (cfg) return cfg.isDue
  return examCode !== 'annual'
}

const progressStartMonth = OFFICIAL_MONTHS[0].calendarMonth

function getProgressCycleStartYear(referenceDate: Date): number {
  const month = referenceDate.getMonth() + 1 // 1..12
  const year = referenceDate.getFullYear()
  return month >= progressStartMonth ? year : year - 1
}

export function getMonthCalendarDate(monthCode: MonthCode, cycleStartYear: number): Date {
  const m = OFFICIAL_MONTHS.find((item) => item.code === monthCode)
  if (!m) return new Date(cycleStartYear, progressStartMonth - 1, 1)
  const year = m.calendarMonth >= progressStartMonth ? cycleStartYear : cycleStartYear + 1
  return new Date(year, m.calendarMonth - 1, 1)
}

export function isMonthDue(
  monthCode: MonthCode,
  referenceDate = new Date(),
  cycleStartYear = getProgressCycleStartYear(referenceDate)
): boolean {
  const monthStart = getMonthCalendarDate(monthCode, cycleStartYear)
  const refMonthStart = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1)
  return monthStart <= refMonthStart
}

export function calculateExamPercentage(
  portfolio: StudentPortfolio,
  examCode: ExamCode,
  examConfigs: ExamConfiguration[]
): { percentage: number | null; scoredSubjects: number; totalSubjects: number } {
  let obtainedSum = 0
  let maxSum = 0
  let scoredSubjects = 0

  for (const subject of OFFICIAL_SUBJECTS) {
    const entry = portfolio.academicMarks.find(
      (m) => m.examCode === examCode && m.subjectCode === subject.code
    )
    if (entry && entry.status === 'present' && entry.marksObtained !== null) {
      obtainedSum += entry.marksObtained
      maxSum += getMaxMarks(examConfigs, examCode, subject.code)
      scoredSubjects += 1
    }
  }

  return {
    percentage: maxSum > 0 ? (obtainedSum / maxSum) * 100 : null,
    scoredSubjects,
    totalSubjects: OFFICIAL_SUBJECTS.length,
  }
}

export function calculateSubjectPercentage(
  portfolio: StudentPortfolio,
  subjectCode: SubjectCode,
  examConfigs: ExamConfiguration[]
): { percentage: number | null; examCount: number } {
  const pcts: number[] = []
  for (const exam of OFFICIAL_EXAMS) {
    const entry = portfolio.academicMarks.find(
      (m) => m.examCode === exam.code && m.subjectCode === subjectCode
    )
    if (entry && entry.status === 'present' && entry.marksObtained !== null) {
      const maxMarks = getMaxMarks(examConfigs, exam.code, subjectCode)
      if (maxMarks > 0) {
        pcts.push((entry.marksObtained / maxMarks) * 100)
      }
    }
  }
  return {
    percentage: pcts.length > 0 ? pcts.reduce((a, b) => a + b, 0) / pcts.length : null,
    examCount: pcts.length,
  }
}

export function calculateStudentAcademicAverage(
  portfolio: StudentPortfolio,
  examConfigs: ExamConfiguration[]
): number | null {
  const normalized: number[] = []
  for (const entry of portfolio.academicMarks) {
    if (entry.status === 'present' && entry.marksObtained !== null) {
      const maxMarks = getMaxMarks(examConfigs, entry.examCode, entry.subjectCode)
      if (maxMarks > 0) {
        normalized.push((entry.marksObtained / maxMarks) * 100)
      }
    }
  }
  if (normalized.length === 0) return null
  return normalized.reduce((sum, v) => sum + v, 0) / normalized.length
}

export function calculateBehaviourAverage(portfolio: StudentPortfolio): {
  average: number | null
  completedCount: number
  isComplete: boolean
} {
  const valid = portfolio.behaviour.filter(
    (b) => b.rating !== null && Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 10
  )
  return {
    average: valid.length > 0 ? valid.reduce((sum, b) => sum + (b.rating ?? 0), 0) / valid.length : null,
    completedCount: valid.length,
    isComplete: valid.length === OFFICIAL_BEHAVIOUR_PARAMETERS.length,
  }
}

export function getSkillCounts(portfolio: StudentPortfolio): Record<SkillRating | 'Unassessed', number> {
  const counts: Record<SkillRating | 'Unassessed', number> = {
    Excellent: 0,
    Good: 0,
    'Needs Improvement': 0,
    Unassessed: 0,
  }
  for (const skill of OFFICIAL_SKILLS) {
    const found = portfolio.skills.find((s) => s.skillCode === skill.code)
    if (found?.rating) {
      counts[found.rating] += 1
    } else {
      counts.Unassessed += 1
    }
  }
  return counts
}

export function calculatePortfolioCompletion(
  portfolio: StudentPortfolio,
  examConfigs: ExamConfiguration[],
  institution?: Institution,
  referenceDate = new Date()
): PortfolioCompletionSummary {
  const missingItems: string[] = []
  const sectionStatuses: Record<number, SectionStatus> = {}

  // Section 1: Personal Info
  const s1Filled = [
    portfolio.studentName.trim(),
    portfolio.parentName.trim(),
    portfolio.rollNo.trim(),
    portfolio.dateOfBirth.trim(),
  ].filter(Boolean).length
  if (s1Filled === 4) {
    sectionStatuses[1] = 'Completed'
  } else if (s1Filled > 0) {
    sectionStatuses[1] = 'In Progress'
    if (!portfolio.parentName.trim()) missingItems.push("Father's/Mother's Name")
    if (!portfolio.dateOfBirth.trim()) missingItems.push('Date of Birth')
  } else {
    sectionStatuses[1] = 'Not Started'
    missingItems.push('Personal Information')
  }

  // Section 2: Academic Progress Record
  const dueExams = OFFICIAL_EXAMS.filter((e) => isExamDue(examConfigs, e.code))
  const expectedMarksCount = dueExams.length * (OFFICIAL_SUBJECTS.length + OFFICIAL_GRADED_SUBJECTS.length)
  const filledDueMarks = portfolio.academicMarks.filter(
    (m) =>
      dueExams.some((e) => e.code === m.examCode) &&
      (m.marksObtained !== null || m.status !== 'present')
  ).length + (portfolio.academicGrades ?? []).filter(
    (grade) => dueExams.some((exam) => exam.code === grade.examCode) && grade.gradeObtained !== null
  ).length
  const totalFilledMarks = portfolio.academicMarks.filter(
    (m) => m.marksObtained !== null || m.status !== 'present'
  ).length + (portfolio.academicGrades ?? []).filter((grade) => grade.gradeObtained !== null).length
  const examsCompletedCount = OFFICIAL_EXAMS.filter((e) => {
    const count = portfolio.academicMarks.filter(
      (m) => m.examCode === e.code && (m.marksObtained !== null || m.status !== 'present')
    ).length + (portfolio.academicGrades ?? []).filter(
      (grade) => grade.examCode === e.code && grade.gradeObtained !== null
    ).length
    return count === OFFICIAL_SUBJECTS.length + OFFICIAL_GRADED_SUBJECTS.length
  }).length

  if (expectedMarksCount === 0) {
    sectionStatuses[2] = 'Not Yet Due'
  } else if (filledDueMarks >= expectedMarksCount) {
    sectionStatuses[2] = 'Completed'
  } else if (filledDueMarks > 0 || totalFilledMarks > 0) {
    sectionStatuses[2] = 'In Progress'
    missingItems.push('Pending examination marks')
  } else {
    sectionStatuses[2] = 'Not Started'
    missingItems.push('Academic Progress marks')
  }

  // Section 3: Monthly Progress Tracker (only due months count toward current completion)
  const dueMonths = OFFICIAL_MONTHS.filter((m) => isMonthDue(m.code, referenceDate))
  const monthlyCompletedCount = dueMonths.filter((m) => {
    const rec = portfolio.monthlyProgress.find((p) => p.monthCode === m.code)
    return Boolean(rec && (rec.academicProgress.trim() || rec.remarks.trim()))
  }).length
  const monthlyPendingCount = Math.max(0, dueMonths.length - monthlyCompletedCount)

  if (dueMonths.length === 0) {
    sectionStatuses[3] = 'Not Yet Due'
  } else if (monthlyCompletedCount === dueMonths.length) {
    sectionStatuses[3] = 'Completed'
  } else if (monthlyCompletedCount > 0) {
    sectionStatuses[3] = 'In Progress'
    missingItems.push(`${monthlyPendingCount} monthly progress record(s)`)
  } else {
    sectionStatuses[3] = 'Not Started'
    missingItems.push('Monthly Progress Tracker')
  }

  // Section 4: Skill Development
  const skillsCompletedCount = portfolio.skills.filter((s) => s.rating !== null).length
  if (skillsCompletedCount === OFFICIAL_SKILLS.length) {
    sectionStatuses[4] = 'Completed'
  } else if (skillsCompletedCount > 0) {
    sectionStatuses[4] = 'In Progress'
    missingItems.push(`${OFFICIAL_SKILLS.length - skillsCompletedCount} skill rating(s)`)
  } else {
    sectionStatuses[4] = 'Not Started'
    missingItems.push('Skill Development')
  }

  // Section 5: Behaviour & Personality Development
  const behaviourStats = calculateBehaviourAverage(portfolio)
  if (behaviourStats.isComplete) {
    sectionStatuses[5] = 'Completed'
  } else if (behaviourStats.completedCount > 0) {
    sectionStatuses[5] = 'In Progress'
    missingItems.push(`${OFFICIAL_BEHAVIOUR_PARAMETERS.length - behaviourStats.completedCount} behaviour rating(s)`)
  } else {
    sectionStatuses[5] = 'Not Started'
    missingItems.push('Behaviour & Personality ratings')
  }

  // Section 6: Student's Strengths (3 points)
  const filledStrengths = portfolio.strengths.filter((s) => s.trim().length > 0).length
  if (filledStrengths === 3) {
    sectionStatuses[6] = 'Completed'
  } else if (filledStrengths > 0) {
    sectionStatuses[6] = 'In Progress'
    missingItems.push(`${3 - filledStrengths} strength point(s)`)
  } else {
    sectionStatuses[6] = 'Not Started'
    if (institution?.requiredNarrativeFields.requireStrengths ?? true) {
      missingItems.push("Student's Strengths")
    }
  }

  // Section 7: Areas Requiring Improvement (3 points)
  const filledImprovements = portfolio.improvementAreas.filter((s) => s.trim().length > 0).length
  if (filledImprovements === 3) {
    sectionStatuses[7] = 'Completed'
  } else if (filledImprovements > 0) {
    sectionStatuses[7] = 'In Progress'
    missingItems.push(`${3 - filledImprovements} improvement area(s)`)
  } else {
    sectionStatuses[7] = 'Not Started'
    if (institution?.requiredNarrativeFields.requireImprovementAreas ?? true) {
      missingItems.push('Areas Requiring Improvement')
    }
  }

  // Section 8: Teacher's Monthly Remarks
  const remarksCount = portfolio.teacherMonthlyRemarks.filter((r) => r.remark.trim().length > 0).length
  if (dueMonths.length === 0) {
    sectionStatuses[8] = 'Not Yet Due'
  } else if (remarksCount >= dueMonths.length) {
    sectionStatuses[8] = 'Completed'
  } else if (remarksCount > 0) {
    sectionStatuses[8] = 'In Progress'
  } else {
    sectionStatuses[8] = 'Not Started'
  }

  // Section 9: Parent's Feedback
  const hasFeedback = portfolio.parentFeedback.feedbackText.trim().length > 0
  sectionStatuses[9] = hasFeedback
    ? 'Completed'
    : institution?.requiredNarrativeFields.requireParentFeedback
      ? 'Not Started'
      : 'Not Yet Due'

  // Section 10: Overall Progress & Achievement
  const hasBeginning = portfolio.overallProgress.beginningOfSession.trim().length > 0
  const hasMid = portfolio.overallProgress.midSessionProgress.trim().length > 0
  const hasEnd = portfolio.overallProgress.endOfSessionProgress.trim().length > 0
  const annualDue = isExamDue(examConfigs, 'annual')
  const expectedOverall = annualDue ? 3 : 2
  const filledOverall = [hasBeginning, hasMid, hasEnd].filter(Boolean).length

  if (filledOverall >= expectedOverall) {
    sectionStatuses[10] = 'Completed'
  } else if (filledOverall > 0) {
    sectionStatuses[10] = 'In Progress'
  } else {
    sectionStatuses[10] = 'Not Started'
  }

  // Current completion ratio across active/due sections
  const currentWeights: number[] = []
  const pushStatusScore = (status: SectionStatus, ratio: number) => {
    if (status === 'Not Yet Due') return
    currentWeights.push(ratio)
  }

  pushStatusScore(sectionStatuses[1], s1Filled / 4)
  pushStatusScore(sectionStatuses[2], expectedMarksCount > 0 ? Math.min(1, filledDueMarks / expectedMarksCount) : 1)
  pushStatusScore(sectionStatuses[3], dueMonths.length > 0 ? monthlyCompletedCount / dueMonths.length : 1)
  pushStatusScore(sectionStatuses[4], skillsCompletedCount / OFFICIAL_SKILLS.length)
  pushStatusScore(sectionStatuses[5], behaviourStats.completedCount / OFFICIAL_BEHAVIOUR_PARAMETERS.length)
  pushStatusScore(sectionStatuses[6], filledStrengths / 3)
  pushStatusScore(sectionStatuses[7], filledImprovements / 3)
  pushStatusScore(sectionStatuses[8], dueMonths.length > 0 ? Math.min(1, remarksCount / dueMonths.length) : 1)
  if (institution?.requiredNarrativeFields.requireParentFeedback) {
    pushStatusScore(sectionStatuses[9], hasFeedback ? 1 : 0)
  }
  pushStatusScore(sectionStatuses[10], Math.min(1, filledOverall / expectedOverall))

  const currentCompletionPct =
    currentWeights.length > 0
      ? Math.round((currentWeights.reduce((a, b) => a + b, 0) / currentWeights.length) * 100)
      : 0

  // Annual completion across all 10 sections (full year denominator)
  const totalFullMarks = OFFICIAL_EXAMS.length * OFFICIAL_SUBJECTS.length
  const annualScores = [
    s1Filled / 4,
    totalFilledMarks / totalFullMarks,
    portfolio.monthlyProgress.filter((m) => m.academicProgress.trim() || m.remarks.trim()).length / OFFICIAL_MONTHS.length,
    skillsCompletedCount / OFFICIAL_SKILLS.length,
    behaviourStats.completedCount / OFFICIAL_BEHAVIOUR_PARAMETERS.length,
    filledStrengths / 3,
    filledImprovements / 3,
    Math.min(1, remarksCount / OFFICIAL_MONTHS.length),
    hasFeedback ? 1 : 0,
    filledOverall / 3,
  ]
  const annualCompletionPct = Math.round(
    (annualScores.reduce((a, b) => a + b, 0) / annualScores.length) * 100
  )

  const overallStatus: 'Not Started' | 'In Progress' | 'Completed' =
    currentCompletionPct === 0 ? 'Not Started' : currentCompletionPct >= 100 ? 'Completed' : 'In Progress'

  return {
    currentCompletionPct,
    annualCompletionPct,
    overallStatus,
    sectionStatuses,
    missingItems,
    monthlyCompletedCount,
    monthlyExpectedCount: dueMonths.length,
    monthlyPendingCount,
    skillsCompletedCount,
    behaviourCompletedCount: behaviourStats.completedCount,
    examsCompletedCount,
  }
}

export function calculateClassAnalytics(
  portfolios: StudentPortfolio[],
  examConfigs: ExamConfiguration[],
  institution?: Institution,
  referenceDate = new Date()
) {
  const supportThreshold = institution?.academicSupportThresholdPct ?? 60
  const completions = portfolios.map((p) =>
    calculatePortfolioCompletion(p, examConfigs, institution, referenceDate)
  )

  const completedCount = completions.filter((c) => c.overallStatus === 'Completed').length
  const inProgressCount = completions.filter((c) => c.overallStatus === 'In Progress').length
  const notStartedCount = completions.filter((c) => c.overallStatus === 'Not Started').length

  const studentAverages = portfolios
    .map((p) => ({
      portfolio: p,
      avg: calculateStudentAcademicAverage(p, examConfigs),
    }))
    .filter((item): item is { portfolio: StudentPortfolio; avg: number } => item.avg !== null)

  const classAcademicAverage =
    studentAverages.length > 0
      ? studentAverages.reduce((sum, s) => sum + s.avg, 0) / studentAverages.length
      : null

  const studentsRequiringSupport = studentAverages
    .filter((s) => s.avg < supportThreshold)
    .map((s) => s.portfolio)

  const subjectStats = OFFICIAL_SUBJECTS.map((subject) => {
    const validPercentages: number[] = []
    for (const p of portfolios) {
      const sub = calculateSubjectPercentage(p, subject.code as SubjectCode, examConfigs)
      if (sub.percentage !== null) validPercentages.push(sub.percentage)
    }
    return {
      subject,
      average:
        validPercentages.length > 0
          ? validPercentages.reduce((a, b) => a + b, 0) / validPercentages.length
          : null,
      validCount: validPercentages.length,
      highest: validPercentages.length > 0 ? Math.max(...validPercentages) : null,
      lowest: validPercentages.length > 0 ? Math.min(...validPercentages) : null,
    }
  })

  const examStats = OFFICIAL_EXAMS.map((exam) => {
    const validPercentages: number[] = []
    let completedStudents = 0
    for (const p of portfolios) {
      const res = calculateExamPercentage(p, exam.code as ExamCode, examConfigs)
      if (res.percentage !== null) validPercentages.push(res.percentage)
      if (res.scoredSubjects === OFFICIAL_SUBJECTS.length) completedStudents += 1
    }
    return {
      exam,
      average:
        validPercentages.length > 0
          ? validPercentages.reduce((a, b) => a + b, 0) / validPercentages.length
          : null,
      assessedStudents: validPercentages.length,
      completedStudents,
      completionRate: portfolios.length > 0 ? (completedStudents / portfolios.length) * 100 : 0,
    }
  })

  const skillStats = OFFICIAL_SKILLS.map((skill) => {
    let excellent = 0
    let good = 0
    let needsImprovement = 0
    let unassessed = 0
    for (const p of portfolios) {
      const found = p.skills.find((s) => s.skillCode === skill.code as SkillCode)
      if (found?.rating === 'Excellent') excellent += 1
      else if (found?.rating === 'Good') good += 1
      else if (found?.rating === 'Needs Improvement') needsImprovement += 1
      else unassessed += 1
    }
    return { skill, excellent, good, needsImprovement, unassessed }
  })

  const behaviourStats = OFFICIAL_BEHAVIOUR_PARAMETERS.map((param) => {
    const ratings: number[] = []
    for (const p of portfolios) {
      const found = p.behaviour.find((b) => b.parameterCode === param.code as BehaviourCode)
      if (found?.rating !== null && found?.rating !== undefined) ratings.push(found.rating)
    }
    return {
      parameter: param,
      average: ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
      assessedCount: ratings.length,
    }
  })

  const monthlyCompletedTotal = completions.reduce((sum, c) => sum + c.monthlyCompletedCount, 0)
  const monthlyPendingTotal = completions.reduce((sum, c) => sum + c.monthlyPendingCount, 0)
  const skillAssessmentsCompleted = completions.filter(
    (c) => c.skillsCompletedCount === OFFICIAL_SKILLS.length
  ).length
  const behaviourAssessmentsCompleted = completions.filter(
    (c) => c.behaviourCompletedCount === OFFICIAL_BEHAVIOUR_PARAMETERS.length
  ).length

  return {
    totalStudents: portfolios.length,
    completedCount,
    inProgressCount,
    notStartedCount,
    incompleteCount: inProgressCount + notStartedCount,
    classCompletionPct:
      completions.length > 0
        ? Math.round(completions.reduce((s, c) => s + c.currentCompletionPct, 0) / completions.length)
        : 0,
    classAcademicAverage,
    studentsRequiringSupport,
    monthlyCompletedTotal,
    monthlyPendingTotal,
    skillAssessmentsCompleted,
    behaviourAssessmentsCompleted,
    subjectStats,
    examStats,
    skillStats,
    behaviourStats,
  }
}
