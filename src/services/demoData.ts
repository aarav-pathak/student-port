import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  SKILL_CATEGORIES,
  type AcademicSession,
  type AuditLogEntry,
  type ClassSection,
  type ClassTeacherAssignment,
  type ExamConfiguration,
  type Institution,
  type SchoolClass,
  type SkillRating,
  type StudentPortfolio,
  type UserProfile,
} from '@/types/domain'

export const DEMO_INSTITUTION_ID = '11111111-1111-1111-1111-111111111111'
export const DEMO_SESSION_ID = '22222222-2222-2222-2222-222222222222'
export const DEMO_CLASS_ID = '33333333-3333-3333-3333-333333333333'
export const DEMO_SECTION_ID = '44444444-4444-4444-4444-444444444444'
export const DEMO_TEACHER_ID = '55555555-5555-5555-5555-555555555555'
export const DEMO_ADMIN_ID = '66666666-6666-6666-6666-666666666666'
export const DEMO_SUPERADMIN_ID = '77777777-7777-7777-7777-777777777777'

export const demoInstitution: Institution = {
  id: DEMO_INSTITUTION_ID,
  name: 'Delhi World Public School, Banda',
  code: 'DWPS-BANDA',
  address: 'Banda',
  academicSupportThresholdPct: 60,
  requiredNarrativeFields: {
    requireStrengths: true,
    requireImprovementAreas: true,
    requireMonthlyRemarks: false,
    requireParentFeedback: false,
    requireEndOfSession: false,
  },
}

export const demoProfiles: UserProfile[] = [
  {
    id: DEMO_TEACHER_ID,
    institutionId: DEMO_INSTITUTION_ID,
    email: 'sulochana.tripathi@dwpsbanda.demo',
    fullName: 'Sulochana Tripathi',
    role: 'class_teacher',
    isActive: true,
  },
  {
    id: DEMO_ADMIN_ID,
    institutionId: DEMO_INSTITUTION_ID,
    email: 'admin@dwpsbanda.demo',
    fullName: 'Sulochana Tripathi (Admin)',
    role: 'administrator',
    isActive: true,
  },
  {
    id: DEMO_SUPERADMIN_ID,
    institutionId: DEMO_INSTITUTION_ID,
    email: 'superadmin@dwpsbanda.demo',
    fullName: 'Sulochana Tripathi (Super Admin)',
    role: 'superadministrator',
    isActive: true,
  },
]

export const demoSessions: AcademicSession[] = [
  {
    id: DEMO_SESSION_ID,
    institutionId: DEMO_INSTITUTION_ID,
    name: '2026–27',
    startDate: '2026-04-01',
    endDate: '2027-03-31',
    isActive: true,
  },
]

export const demoClasses: SchoolClass[] = [
  { id: DEMO_CLASS_ID, institutionId: DEMO_INSTITUTION_ID, name: '8', displayOrder: 8 },
]

export const demoSections: ClassSection[] = []

export const demoAssignments: ClassTeacherAssignment[] = [
  {
    id: '77777777-7777-7777-7777-777777777771',
    institutionId: DEMO_INSTITUTION_ID,
    teacherId: DEMO_TEACHER_ID,
    teacherName: 'Sulochana Tripathi',
    classId: DEMO_CLASS_ID,
    className: '8',
    sectionId: null,
    sectionName: '',
    academicSessionId: DEMO_SESSION_ID,
    sessionName: '2026–27',
  },
]

export const demoExamConfigs: ExamConfiguration[] = [
  { id: 'cfg-ut1', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'ut1', subjectCode: 'all', maxMarks: 25, isDue: true },
  { id: 'cfg-hy', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'half_yearly', subjectCode: 'all', maxMarks: 80, isDue: true },
  { id: 'cfg-ut2', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'ut2', subjectCode: 'all', maxMarks: 20, isDue: true },
  { id: 'cfg-ann', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'annual', subjectCode: 'all', maxMarks: 100, isDue: false },
]

const SAMPLE_CLASS8_STUDENTS: Array<{
  rollNo: string
  admissionNo: string
  studentName: string
  parentName: string
  ratio: number
}> = [
  { rollNo: '1', admissionNo: '2022/01', studentName: 'Aarav Mishra', parentName: 'Ramesh Mishra', ratio: 0.88 },
  { rollNo: '2', admissionNo: '2022/02', studentName: 'Ananya Tiwari', parentName: 'Sunita Tiwari', ratio: 0.91 },
  { rollNo: '3', admissionNo: '2022/03', studentName: 'Devansh Gupta', parentName: 'Alok Gupta', ratio: 0.74 },
  { rollNo: '4', admissionNo: '2022/04', studentName: 'Ishika Verma', parentName: 'Manoj Verma', ratio: 0.82 },
  { rollNo: '5', admissionNo: '2022/05', studentName: 'Kabir Shukla', parentName: 'Prakash Shukla', ratio: 0.56 },
  { rollNo: '6', admissionNo: '2022/06', studentName: 'Meera Dubey', parentName: 'Rajesh Dubey', ratio: 0.85 },
  { rollNo: '7', admissionNo: '2022/07', studentName: 'Pranav Chaturvedi', parentName: 'Vivek Chaturvedi', ratio: 0.79 },
  { rollNo: '8', admissionNo: '2022/08', studentName: 'Rhea Dwivedi', parentName: 'Sanjay Dwivedi', ratio: 0.92 },
  { rollNo: '9', admissionNo: '2022/09', studentName: 'Shaurya Bajpai', parentName: 'Anil Bajpai', ratio: 0.67 },
  { rollNo: '10', admissionNo: '2022/10', studentName: 'Tanvi Saxena', parentName: 'Deepak Saxena', ratio: 0.84 },
  { rollNo: '11', admissionNo: '2022/11', studentName: 'Utkarsh Pandey', parentName: 'Nitin Pandey', ratio: 0.54 },
  { rollNo: '12', admissionNo: '2022/12', studentName: 'Vanya Srivastava', parentName: 'Pankaj Srivastava', ratio: 0.89 },
  { rollNo: '13', admissionNo: '2022/13', studentName: 'Yashvardhan Singh', parentName: 'Vikram Singh', ratio: 0.76 },
  { rollNo: '14', admissionNo: '2022/72', studentName: 'Satyarth Singh', parentName: 'Ram Gopal; Vinita Devi', ratio: 0.82 },
]

export function createDemoPortfolios(): StudentPortfolio[] {
  return SAMPLE_CLASS8_STUDENTS.map((s, index) => {
    const isIncomplete = index >= 11

    const academicMarks = OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_SUBJECTS.map((subject, sIdx) => {
        if (exam.code === 'annual' || exam.code === 'ut1') {
          return {
            subjectCode: subject.code,
            examCode: exam.code,
            marksObtained: null,
            status: 'present' as const,
          }
        }
        if (s.rollNo === '14' && exam.code === 'half_yearly') {
          const preset: Record<string, number> = {
            english: 78,
            hindi: 76,
            mathematics: 40,
            science: 80,
            social_studies: 76,
            computer: 42,
            gk: 44,
            sanskrit: 77,
          }
          return {
            subjectCode: subject.code,
            examCode: exam.code,
            marksObtained: preset[subject.code] ?? 65,
            status: 'present' as const,
            updatedAt: '2026-12-05T10:00:00.000Z',
          }
        }
        if (s.rollNo === '14' && exam.code === 'ut2') {
          const preset: Record<string, number> = {
            english: 20,
            hindi: 20,
            mathematics: 12,
            science: 20,
            social_studies: 20,
            computer: 20,
            gk: 18,
            sanskrit: 18,
          }
          return {
            subjectCode: subject.code,
            examCode: exam.code,
            marksObtained: preset[subject.code] ?? 16,
            status: 'present' as const,
            updatedAt: '2026-12-08T10:00:00.000Z',
          }
        }
        const max = exam.defaultMaxMarks
        const offset = ((sIdx % 3) - 1) * 0.04
        return {
          subjectCode: subject.code,
          examCode: exam.code,
          marksObtained: Math.round(max * Math.max(0.3, Math.min(0.96, s.ratio + offset))),
          status: 'present' as const,
          updatedAt: '2026-12-05T10:00:00.000Z',
        }
      })
    )

    const academicGrades = OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_GRADED_SUBJECTS.map((subject) => ({
        subjectCode: subject.code,
        examCode: exam.code,
        gradeObtained: exam.code === 'half_yearly' ? ('B' as const) : null,
      }))
    )

    const monthlyProgress = OFFICIAL_MONTHS.map((month, mIdx) => ({
      monthCode: month.code,
      academicProgress:
        !isIncomplete && mIdx <= 7
          ? 'Consistent classroom engagement and steady concept retention.'
          : '',
      remarks:
        !isIncomplete && mIdx <= 7
          ? s.ratio < 0.6
            ? 'Needs additional practice in Mathematics.'
            : 'Keep up the steady effort.'
          : '',
    }))

    const skills = OFFICIAL_SKILLS.map((skill, sIdx) => ({
      skillCode: skill.code,
      rating: (isIncomplete && sIdx >= 3
        ? null
        : s.ratio >= 0.85
          ? SKILL_CATEGORIES[0]
          : s.ratio < 0.6 && skill.code === 'mathematical_skills'
            ? SKILL_CATEGORIES[2]
            : SKILL_CATEGORIES[1]) as SkillRating | null,
    }))

    const behaviour = OFFICIAL_BEHAVIOUR_PARAMETERS.map((param, bIdx) => ({
      parameterCode: param.code,
      rating: isIncomplete && bIdx >= 4 ? null : Math.min(10, Math.max(5, Math.round(s.ratio * 10))),
    }))

    return {
      id: `portfolio-class8-${s.rollNo}`,
      studentId: `student-class8-${s.rollNo}`,
      institutionId: DEMO_INSTITUTION_ID,
      academicSessionId: DEMO_SESSION_ID,
      classId: DEMO_CLASS_ID,
      sectionId: null,
      studentName: s.studentName,
      parentName: s.parentName,
      admissionNo: s.admissionNo,
      className: '8',
      sectionName: '',
      rollNo: s.rollNo,
      dateOfBirth: index === 13 ? '' : `2013-0${(index % 9) + 1}-14`,
      classTeacherName: 'Sulochana Tripathi',
      academicMarks,
      academicGrades,
      monthlyProgress,
      skills,
      behaviour,
      strengths: isIncomplete
        ? ['', '', '']
        : [
            'Demonstrates strong reading comprehension and analytical thinking.',
            'Participates actively in classroom discussions.',
            'Maintains neat and organized written work.',
          ],
      improvementAreas: isIncomplete
        ? ['', '', '']
        : [
            'Needs regular practice in problem-solving speed in Mathematics.',
            'Can double-check answers before submission.',
            'Encourage deeper participation in group activities.',
          ],
      teacherMonthlyRemarks: isIncomplete
        ? []
        : [
            {
              monthCode: 'november' as const,
              remark: 'Steady improvement observed across core subjects.',
              updatedAt: '2026-11-28T10:00:00.000Z',
            },
          ],
      parentFeedback: {
        feedbackText: isIncomplete
          ? ''
          : 'We appreciate the regular guidance and see steady improvement at home.',
        sourceType: 'teacher_transcribed',
        recordedByName: 'Sulochana Tripathi',
        recordedAt: isIncomplete ? null : '2026-11-20T10:00:00.000Z',
        history: [],
      },
      overallProgress: {
        beginningOfSession: isIncomplete ? '' : 'Started Class 8 with good foundational readiness.',
        midSessionProgress: isIncomplete ? '' : 'Showed steady progress in Half Yearly assessments.',
        endOfSessionProgress: '',
      },
      createdAt: '2026-04-05T09:00:00.000Z',
      updatedAt: '2026-12-08T10:00:00.000Z',
      version: 1,
    }
  })
}

export const demoAuditLogs: AuditLogEntry[] = []
