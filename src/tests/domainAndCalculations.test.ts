import { describe, expect, it } from 'vitest'
import { buildPortfolioFilename } from '@/lib/utils'
import { createEmptyPortfolio } from '@/services/dataService'
import { demoExamConfigs, demoInstitution } from '@/services/demoData'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_MONTHS,
  OFFICIAL_SECTIONS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  SKILL_CATEGORIES,
} from '@/types/domain'
import {
  calculateBehaviourAverage,
  calculateExamPercentage,
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
  getMaxMarks,
  isMonthDue,
} from '@/utils/calculations'
import { generateClassSummary, generateStudentSummary } from '@/utils/summaries'
import {
  validateBehaviourRating,
  validateMarkValue,
  validateSkillRating,
} from '@/utils/validation'

describe('Official School Portfolio Reference Structure', () => {
  it('preserves exact 10 sections in exact order', () => {
    expect(OFFICIAL_SECTIONS.map((s) => s.title)).toEqual([
      "Student’s Personal Information",
      'Academic Progress Record',
      'Monthly Progress Tracker',
      'Skill Development',
      'Behaviour & Personality Development',
      "Student’s Strengths",
      'Areas Requiring Improvement',
      "Teacher’s Monthly Remarks",
      "Parent’s Feedback",
      'Overall Progress & Achievement',
    ])
  })

  it('preserves the sheet subjects, Art grade, exams, November progress cycle, skills, and behaviour parameters', () => {
    expect(OFFICIAL_SUBJECTS.map((s) => s.name)).toEqual([
      'English',
      'Hindi',
      'Mathematics',
      'Science',
      'S.St',
      'Computer',
      'G.K.',
      'Sanskrit',
    ])
    expect(OFFICIAL_GRADED_SUBJECTS.map((s) => s.name)).toEqual(['Art'])
    expect(OFFICIAL_EXAMS.map((e) => e.name)).toEqual([
      'UT-1',
      'Half Yearly',
      'Unit Test II',
      'Annual',
    ])
    expect(OFFICIAL_MONTHS.map((m) => m.name)).toEqual([
      'November',
      'December',
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
    ])
    expect(OFFICIAL_SKILLS.map((s) => s.name)).toEqual([
      'Reading',
      'Writing',
      'Speaking',
      'Listening',
      'Mathematical Skills',
      'Creative Skills',
    ])
    expect(SKILL_CATEGORIES).toEqual(['Excellent', 'Good', 'Needs Improvement'])
    expect(OFFICIAL_BEHAVIOUR_PARAMETERS.map((b) => b.name)).toEqual([
      'Discipline',
      'Punctuality',
      'Confidence',
      'Cooperation',
      'Classroom Participation',
      'Homework Completion',
      'Communication Skills',
    ])
  })
})

describe('Validation, Calculations & Completion Tracking', () => {
  it('validates marks against configured max marks and preserves blank vs zero', () => {
    expect(validateMarkValue(null, 25).valid).toBe(true)
    expect(validateMarkValue(0, 25).valid).toBe(true)
    expect(validateMarkValue(25, 25).valid).toBe(true)
    expect(validateMarkValue(26, 25).valid).toBe(false)
    expect(validateMarkValue(-1, 25).valid).toBe(false)

    expect(validateBehaviourRating(1)).toBe(true)
    expect(validateBehaviourRating(10)).toBe(true)
    expect(validateBehaviourRating(0)).toBe(false)
    expect(validateBehaviourRating(11)).toBe(false)
    expect(validateBehaviourRating(7.5)).toBe(false)

    expect(validateSkillRating('Excellent')).toBe(true)
    expect(validateSkillRating('Invalid')).toBe(false)
  })

  it('normalizes percentages across exams with different max marks and keeps missing marks as null', () => {
    const p = createEmptyPortfolio({
      studentName: 'Test Student',
      parentName: 'Test Parent',
      rollNo: '1',
      dateOfBirth: '2018-05-10',
      classId: 'c1',
      className: '3rd',
      sectionId: 's1',
      sectionName: 'A',
      classTeacherName: 'Srishti Chauhan',
      academicSessionId: 'ses1',
      institutionId: 'inst1',
    })

    // Enter 20/20 in UT-1 English and an actual zero in Half Yearly English.
    p.academicMarks = p.academicMarks.map((m) => {
      if (m.examCode === 'ut1' && m.subjectCode === 'english') {
        return { ...m, marksObtained: 20 }
      }
      if (m.examCode === 'half_yearly' && m.subjectCode === 'english') {
        return { ...m, marksObtained: 0 }
      }
      return m
    })

    const ut1 = calculateExamPercentage(p, 'ut1', demoExamConfigs)
    expect(ut1.percentage).toBeCloseTo(100)
    expect(ut1.scoredSubjects).toBe(1)

    const hy = calculateExamPercentage(p, 'half_yearly', demoExamConfigs)
    expect(hy.percentage).toBe(0) // actual zero

    const overallAvg = calculateStudentAcademicAverage(p, demoExamConfigs)
    expect(overallAvg).toBeCloseTo(50)

    for (const exam of ['half_yearly', 'annual'] as const) {
      for (const configs of [[], demoExamConfigs]) {
        expect(getMaxMarks(configs, exam, 'english')).toBe(80)
        expect(getMaxMarks(configs, exam, 'computer')).toBe(50)
        expect(getMaxMarks(configs, exam, 'gk')).toBe(50)
      }
    }
    for (const exam of ['ut1', 'ut2'] as const) {
      for (const subject of OFFICIAL_SUBJECTS) {
        expect(getMaxMarks([], exam, subject.code)).toBe(20)
        expect(getMaxMarks(demoExamConfigs, exam, subject.code)).toBe(20)
      }
    }
  })

  it('marks behaviour complete only when all 7 parameters are rated', () => {
    const p = createEmptyPortfolio({
      studentName: 'Test Student',
      parentName: 'Test Parent',
      rollNo: '2',
      dateOfBirth: '2018-05-10',
      classId: 'c1',
      className: '3rd',
      sectionId: 's1',
      sectionName: 'A',
      classTeacherName: 'Srishti Chauhan',
      academicSessionId: 'ses1',
      institutionId: 'inst1',
    })

    p.behaviour = p.behaviour.map((b, i) => (i < 6 ? { ...b, rating: 8 } : b))
    expect(calculateBehaviourAverage(p).isComplete).toBe(false)

    p.behaviour = p.behaviour.map((b) => ({ ...b, rating: 8 }))
    const res = calculateBehaviourAverage(p)
    expect(res.isComplete).toBe(true)
    expect(res.average).toBe(8)
  })

  it('does not treat future months as overdue', () => {
    const december = new Date(2026, 11, 15)
    expect(isMonthDue('november', december)).toBe(true)
    expect(isMonthDue('december', december)).toBe(true)
    expect(isMonthDue('january', december)).toBe(false)
    expect(isMonthDue('june', new Date(2027, 5, 1))).toBe(true)
    expect(isMonthDue('october', new Date(2027, 8, 30))).toBe(false)

    const p = createEmptyPortfolio({
      studentName: 'Test Student',
      parentName: 'Test Parent',
      rollNo: '3',
      dateOfBirth: '2018-05-10',
      classId: 'c1',
      className: '3rd',
      sectionId: 's1',
      sectionName: 'A',
      classTeacherName: 'Srishti Chauhan',
      academicSessionId: 'ses1',
      institutionId: 'inst1',
    })

    const comp = calculatePortfolioCompletion(p, demoExamConfigs, demoInstitution, december)
    expect(comp.monthlyExpectedCount).toBe(2)

    p.monthlyProgress.push({ monthCode: 'june', academicProgress: 'Saved earlier', remarks: '' })
    p.strengths = ['Active listening', '', '']
    p.improvementAreas = ['Mathematics problem solving', '', '']
    const afterMarch = calculatePortfolioCompletion(p, demoExamConfigs, demoInstitution, new Date(2027, 5, 1))
    expect(afterMarch.monthlyExpectedCount).toBe(5)
    expect(afterMarch.monthlyCompletedCount).toBe(0)
    expect(afterMarch.sectionStatuses[6]).toBe('Completed')
    expect(afterMarch.sectionStatuses[7]).toBe('Completed')
  })

  it('builds deterministic summaries and exact PDF filenames', () => {
    const p = createEmptyPortfolio({
      studentName: 'Aarav Sharma',
      parentName: 'Rajesh Sharma',
      rollNo: '1',
      dateOfBirth: '2018-05-10',
      classId: 'c1',
      className: '3rd',
      sectionId: 's1',
      sectionName: 'A',
      classTeacherName: 'Srishti Chauhan',
      academicSessionId: 'ses1',
      institutionId: 'inst1',
    })

    expect(buildPortfolioFilename('Aarav Sharma', '3rd', 'A', '1', '2026-27')).toBe(
      'Aarav_Sharma_3rd_A_1_2026_27_Portfolio.pdf'
    )
    expect(generateStudentSummary(p, demoExamConfigs).length).toBeGreaterThan(0)
    expect(generateClassSummary([p], demoExamConfigs, demoInstitution).length).toBeGreaterThan(0)
  })
})
