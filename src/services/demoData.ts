import {
  type AcademicSession,
  type AuditLogEntry,
  type ClassTeacherAssignment,
  type ExamConfiguration,
  type Institution,
  type SchoolClass,
  type UserProfile,
} from '@/types/domain'

export const DEMO_INSTITUTION_ID = '11111111-1111-1111-1111-111111111111'
export const DEMO_SESSION_ID = '22222222-2222-2222-2222-222222222222'
export const DEMO_CLASS_ID = '33333333-3333-3333-3333-333333333333'
export const DEMO_SECTION_ID = '44444444-4444-4444-4444-444444444444'
export const DEMO_TEACHER_ID = '55555555-5555-5555-5555-555555555555'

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
    email: '',
    fullName: 'Sulochana Tripathi',
    role: 'class_teacher',
    isActive: true,
  },
]

export const demoSessions: AcademicSession[] = [
  {
    id: DEMO_SESSION_ID,
    institutionId: DEMO_INSTITUTION_ID,
    name: '2026–27',
    startDate: '',
    endDate: '',
    isActive: true,
  },
]

export const demoClasses: SchoolClass[] = [
  { id: DEMO_CLASS_ID, institutionId: DEMO_INSTITUTION_ID, name: '8', displayOrder: 8 },
]

export const demoSections = []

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

export const demoExamConfigs: ExamConfiguration[] = []

export const demoAuditLogs: AuditLogEntry[] = []
