import {
  OFFICIAL_EXAMS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type ExamConfiguration,
  type Institution,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'
import {
  calculateBehaviourAverage,
  calculateClassAnalytics,
  calculateExamPercentage,
  calculateSubjectPercentage,
} from '@/utils/calculations'

export function generateStudentSummary(
  portfolio: StudentPortfolio,
  examConfigs: ExamConfiguration[]
): string[] {
  const lines: string[] = []

  // Comparable exam percentages
  const examScores = OFFICIAL_EXAMS.map((exam) => ({
    name: exam.name,
    ...calculateExamPercentage(portfolio, exam.code as ExamCode, examConfigs),
  })).filter((e) => e.percentage !== null)

  if (examScores.length > 0) {
    const parts = examScores.map(
      (e) => `${e.percentage!.toFixed(1)}% in ${e.name} (${e.scoredSubjects}/${e.totalSubjects} subjects)`
    )
    lines.push(`Recorded examination results: ${parts.join(', ')}.`)
  } else {
    lines.push('No examination marks have been recorded yet.')
  }

  // Subject performance
  const subjectScores = OFFICIAL_SUBJECTS.map((sub) => ({
    name: sub.name,
    ...calculateSubjectPercentage(portfolio, sub.code as SubjectCode, examConfigs),
  })).filter((s) => s.percentage !== null)

  if (subjectScores.length >= 2) {
    const sorted = [...subjectScores].sort((a, b) => b.percentage! - a.percentage!)
    const best = sorted[0]
    const lowest = sorted[sorted.length - 1]
    lines.push(
      `${best.name} is the highest-performing recorded subject (${best.percentage!.toFixed(1)}%), while ${lowest.name} (${lowest.percentage!.toFixed(1)}%) has the lowest recorded average among entered subjects.`
    )
  } else if (subjectScores.length === 1) {
    lines.push(`${subjectScores[0].name} has a recorded average of ${subjectScores[0].percentage!.toFixed(1)}%.`)
  }

  // Skills
  const excellentSkills = portfolio.skills
    .filter((s) => s.rating === 'Excellent')
    .map((s) => OFFICIAL_SKILLS.find((def) => def.code === s.skillCode)?.name)
    .filter(Boolean)
  const supportSkills = portfolio.skills
    .filter((s) => s.rating === 'Needs Improvement')
    .map((s) => OFFICIAL_SKILLS.find((def) => def.code === s.skillCode)?.name)
    .filter(Boolean)

  if (excellentSkills.length > 0 || supportSkills.length > 0) {
    const skillParts: string[] = []
    if (excellentSkills.length > 0) {
      skillParts.push(`${excellentSkills.join(' and ')} assessed as Excellent`)
    }
    if (supportSkills.length > 0) {
      skillParts.push(`${supportSkills.join(' and ')} marked as Needs Improvement`)
    }
    lines.push(`Skill development: ${skillParts.join('; ')}.`)
  }

  // Behaviour
  const behaviour = calculateBehaviourAverage(portfolio)
  if (behaviour.average !== null) {
    lines.push(
      `Average behaviour rating is ${behaviour.average.toFixed(1)} out of 10 based on ${behaviour.completedCount} of 7 recorded parameters.`
    )
  }

  // Strengths
  const savedStrengths = portfolio.strengths.filter((s) => s.trim().length > 0)
  if (savedStrengths.length > 0) {
    lines.push(`Teacher-recorded strengths include: ${savedStrengths.join(' ')}`)
  }

  return lines
}

export function generateOverallProgressDraft(
  portfolio: StudentPortfolio,
  examConfigs: ExamConfiguration[],
  stage: 'beginning' | 'mid' | 'end'
): string {
  const ut1 = calculateExamPercentage(portfolio, 'ut1', examConfigs)
  const halfYearly = calculateExamPercentage(portfolio, 'half_yearly', examConfigs)
  const annual = calculateExamPercentage(portfolio, 'annual', examConfigs)
  const behaviour = calculateBehaviourAverage(portfolio)

  const excellentSkills = portfolio.skills
    .filter((s) => s.rating === 'Excellent')
    .map((s) => OFFICIAL_SKILLS.find((d) => d.code === s.skillCode)?.name)
    .filter(Boolean)

  if (stage === 'beginning') {
    const parts: string[] = []
    if (ut1.percentage !== null) {
      parts.push(`In UT-1, the student scored ${ut1.percentage.toFixed(1)}% across ${ut1.scoredSubjects} recorded subjects.`)
    }
    if (excellentSkills.length > 0) {
      parts.push(`Early strengths were noted in ${excellentSkills.join(', ')}.`)
    }
    if (parts.length === 0) {
      return 'Initial baseline observations pending recorded UT-1 marks or skill assessments.'
    }
    return parts.join(' ')
  }

  if (stage === 'mid') {
    const parts: string[] = []
    if (ut1.percentage !== null && halfYearly.percentage !== null) {
      const diff = halfYearly.percentage - ut1.percentage
      const trend = diff >= 0 ? `an increase of ${diff.toFixed(1)} percentage points` : `a decrease of ${Math.abs(diff).toFixed(1)} percentage points`
      parts.push(`Between UT-1 (${ut1.percentage.toFixed(1)}%) and Half Yearly (${halfYearly.percentage.toFixed(1)}%), the student showed ${trend}.`)
    } else if (halfYearly.percentage !== null) {
      parts.push(`In Half Yearly examinations, the student achieved ${halfYearly.percentage.toFixed(1)}%.`)
    }
    if (behaviour.average !== null) {
      parts.push(`Classroom behaviour averaged ${behaviour.average.toFixed(1)}/10 across ${behaviour.completedCount} rated parameters.`)
    }
    return parts.length > 0
      ? parts.join(' ')
      : 'Mid-session draft requires Half Yearly marks or behaviour ratings.'
  }

  // End of session
  const parts: string[] = []
  if (annual.percentage !== null) {
    parts.push(`The student achieved ${annual.percentage.toFixed(1)}% in the Annual examination across ${annual.scoredSubjects} subjects.`)
  } else if (halfYearly.percentage !== null) {
    parts.push(`Latest recorded examination average is ${halfYearly.percentage.toFixed(1)}% (Half Yearly); Annual marks are pending.`)
  }
  if (behaviour.isComplete && behaviour.average !== null) {
    parts.push(`Overall behaviour averaged ${behaviour.average.toFixed(1)}/10 across all seven parameters.`)
  }
  return parts.length > 0
    ? parts.join(' ')
    : 'End-of-session summary draft requires recorded examination or behaviour data.'
}

export function generateClassSummary(
  portfolios: StudentPortfolio[],
  examConfigs: ExamConfiguration[],
  institution?: Institution,
  referenceDate = new Date()
): string[] {
  if (portfolios.length === 0) {
    return ['No student portfolios are currently registered in this class.']
  }

  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution, referenceDate)
  const sample = portfolios[0]
  const lines: string[] = []

  lines.push(
    `Class ${sample.className}${sample.sectionName ? `, Section ${sample.sectionName}` : ''} contains ${analytics.totalStudents} students. Of these, ${analytics.completedCount} student portfolios are complete for the current reporting period.`
  )

  if (analytics.classAcademicAverage !== null) {
    lines.push(`The recorded class academic average is ${analytics.classAcademicAverage.toFixed(1)}%.`)
  } else {
    lines.push('No examination marks have been recorded for this class yet.')
  }

  const validSubjects = analytics.subjectStats
    .filter((s) => s.average !== null)
    .sort((a, b) => b.average! - a.average!)
  if (validSubjects.length >= 2) {
    lines.push(
      `${validSubjects[0].subject.name} is the strongest-performing subject (${validSubjects[0].average!.toFixed(1)}%), while ${validSubjects[validSubjects.length - 1].subject.name} (${validSubjects[validSubjects.length - 1].average!.toFixed(1)}%) has the lowest class average among recorded subjects.`
    )
  }

  const validBehaviour = analytics.behaviourStats
    .filter((b) => b.average !== null)
    .sort((a, b) => a.average! - b.average!)
  if (validBehaviour.length > 0) {
    lines.push(
      `${validBehaviour[0].parameter.name} is the behaviour parameter with the lowest average recorded rating (${validBehaviour[0].average!.toFixed(1)}/10 across ${validBehaviour[0].assessedCount} students).`
    )
  }

  if (analytics.incompleteCount > 0) {
    lines.push(`${analytics.incompleteCount} student portfolio(s) require additional updates for the current period.`)
  }

  return lines
}
