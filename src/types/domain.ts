// ClassPulse portfolio reference constants, aligned to the supplied Class 8 school records.

export type UserRole = 'administrator' | 'superadministrator' | 'class_teacher'

export const OFFICIAL_SECTIONS = [
  { id: 1, number: 1, title: "Student’s Personal Information", shortTitle: 'Personal Info' },
  { id: 2, number: 2, title: 'Academic Progress Record', shortTitle: 'Academic Marks' },
  { id: 3, number: 3, title: 'Monthly Progress Tracker', shortTitle: 'Monthly Progress' },
  { id: 4, number: 4, title: 'Skill Development', shortTitle: 'Skills' },
  { id: 5, number: 5, title: 'Behaviour & Personality Development', shortTitle: 'Behaviour' },
  { id: 6, number: 6, title: "Student’s Strengths", shortTitle: 'Strengths' },
  { id: 7, number: 7, title: 'Areas Requiring Improvement', shortTitle: 'Improvements' },
  { id: 8, number: 8, title: "Teacher’s Monthly Remarks", shortTitle: 'Monthly Remarks' },
  { id: 9, number: 9, title: "Parent’s Feedback", shortTitle: 'Parent Feedback' },
  { id: 10, number: 10, title: 'Overall Progress & Achievement', shortTitle: 'Overall Progress' },
] as const

export const OFFICIAL_SUBJECTS = [
  { code: 'english', name: 'English', order: 1 },
  { code: 'hindi', name: 'Hindi', order: 2 },
  { code: 'mathematics', name: 'Mathematics', order: 3 },
  { code: 'science', name: 'Science', order: 4 },
  { code: 'social_studies', name: 'S.St', order: 5 },
  { code: 'computer', name: 'Computer', order: 6 },
  { code: 'gk', name: 'G.K.', order: 7 },
  { code: 'sanskrit', name: 'Sanskrit', order: 8 },
] as const

export type SubjectCode = (typeof OFFICIAL_SUBJECTS)[number]['code']

export const OFFICIAL_GRADED_SUBJECTS = [{ code: 'art', name: 'Art', order: 9 }] as const
export type GradedSubjectCode = (typeof OFFICIAL_GRADED_SUBJECTS)[number]['code']
export type SchoolGrade = 'A' | 'B' | 'C'

export const OFFICIAL_EXAMS = [
  { code: 'ut1', name: 'UT-1', order: 1, defaultMaxMarks: 20, computerAndGkMaxMarks: 20, typicalMonthIndex: 4 }, // August
  { code: 'half_yearly', name: 'Half Yearly', order: 2, defaultMaxMarks: 80, computerAndGkMaxMarks: 50, typicalMonthIndex: 6 }, // October
  { code: 'ut2', name: 'Unit Test II', order: 3, defaultMaxMarks: 20, computerAndGkMaxMarks: 20, typicalMonthIndex: 8 },
  { code: 'annual', name: 'Annual', order: 4, defaultMaxMarks: 80, computerAndGkMaxMarks: 50, typicalMonthIndex: 11 }, // March
] as const

export type ExamCode = (typeof OFFICIAL_EXAMS)[number]['code']

// Calendar order for teacher remarks and historical records.
export const OFFICIAL_MONTHS = [
  { code: 'november', name: 'November', order: 1, calendarMonth: 11 },
  { code: 'december', name: 'December', order: 2, calendarMonth: 12 },
  { code: 'january', name: 'January', order: 3, calendarMonth: 1 },
  { code: 'february', name: 'February', order: 4, calendarMonth: 2 },
  { code: 'march', name: 'March', order: 5, calendarMonth: 3 },
  { code: 'april', name: 'April', order: 6, calendarMonth: 4 },
  { code: 'may', name: 'May', order: 7, calendarMonth: 5 },
  { code: 'june', name: 'June', order: 8, calendarMonth: 6 },
  { code: 'july', name: 'July', order: 9, calendarMonth: 7 },
  { code: 'august', name: 'August', order: 10, calendarMonth: 8 },
  { code: 'september', name: 'September', order: 11, calendarMonth: 9 },
  { code: 'october', name: 'October', order: 12, calendarMonth: 10 },
] as const

export type MonthCode = (typeof OFFICIAL_MONTHS)[number]['code']
export const PROGRESS_MONTHS = OFFICIAL_MONTHS.slice(0, 5)

export const SKILL_CATEGORIES = ['Excellent', 'Good', 'Needs Improvement'] as const
export type SkillRating = (typeof SKILL_CATEGORIES)[number]

export interface SkillDefinition {
  code: SkillCode
  name: string
  order: number
  description: string
  example: string
  rubric: Record<SkillRating, string>
}

export const OFFICIAL_SKILLS = [
  {
    code: 'reading',
    name: 'Reading',
    order: 1,
    description: "The student's ability to read age-appropriate words, sentences and passages with understanding.",
    example: 'The student can read a short story independently and explain its main idea.',
    rubric: {
      Excellent: 'Reads age-appropriate material confidently and understands the content.',
      Good: 'Reads most age-appropriate material with occasional assistance.',
      'Needs Improvement': 'Requires additional support with reading fluency or comprehension.',
    },
  },
  {
    code: 'writing',
    name: 'Writing',
    order: 2,
    description: "The student's ability to write clearly, form sentences and communicate ideas in written form.",
    example: 'The student can write a short paragraph about their school or family.',
    rubric: {
      Excellent: 'Writes clear, organized and understandable sentences independently.',
      Good: 'Writes understandable sentences with occasional corrections.',
      'Needs Improvement': 'Requires additional support with sentence formation, spelling or written expression.',
    },
  },
  {
    code: 'speaking',
    name: 'Speaking',
    order: 3,
    description: "The student's ability to communicate ideas verbally in appropriate classroom situations.",
    example: 'The student can describe a picture or explain an answer to the class.',
    rubric: {
      Excellent: 'Communicates ideas clearly and confidently.',
      Good: 'Communicates ideas with occasional encouragement.',
      'Needs Improvement': 'Benefits from additional opportunities and support for verbal expression.',
    },
  },
  {
    code: 'listening',
    name: 'Listening',
    order: 4,
    description: "The student's ability to understand verbal explanations, instructions and classroom discussions.",
    example: "The student listens to an activity's instructions and completes the required steps.",
    rubric: {
      Excellent: 'Understands and follows age-appropriate instructions independently.',
      Good: 'Understands most instructions with occasional reminders.',
      'Needs Improvement': 'Requires repeated explanations or additional support.',
    },
  },
  {
    code: 'mathematical_skills',
    name: 'Mathematical Skills',
    order: 5,
    description: "The student's ability to understand age-appropriate mathematical concepts and apply them to problems.",
    example: 'The student solves basic arithmetic and explains how the answer was obtained.',
    rubric: {
      Excellent: 'Understands and applies taught concepts independently.',
      Good: 'Solves most problems with occasional assistance.',
      'Needs Improvement': 'Requires more practice and conceptual support.',
    },
  },
  {
    code: 'creative_skills',
    name: 'Creative Skills',
    order: 6,
    description: "The student's ability to express ideas and imagination through age-appropriate creative activities.",
    example: 'The student creates a drawing, story or craft using their own ideas.',
    rubric: {
      Excellent: 'Demonstrates originality and independent creative expression.',
      Good: 'Participates in creative tasks with occasional guidance.',
      'Needs Improvement': 'Benefits from additional opportunities, encouragement and creative exploration.',
    },
  },
] as const

export type SkillCode = (typeof OFFICIAL_SKILLS)[number]['code']

export const OFFICIAL_BEHAVIOUR_PARAMETERS = [
  {
    code: 'discipline',
    name: 'Discipline',
    order: 1,
    description: 'Evaluates how consistently the student follows appropriate classroom routines and agreed classroom rules.',
    example: 'The student follows classroom instructions, respects learning time and handles classroom materials responsibly.',
  },
  {
    code: 'punctuality',
    name: 'Punctuality',
    order: 2,
    description: 'Evaluates timely attendance and readiness for scheduled classroom activities. Consider circumstances beyond the child’s control.',
    example: 'The student generally arrives on time and is prepared to begin classroom activities.',
  },
  {
    code: 'confidence',
    name: 'Confidence',
    order: 3,
    description: 'Evaluates the student’s willingness to attempt learning tasks, express ideas and learn from mistakes. Do not penalize quiet or introverted students simply for their personality.',
    example: 'The student volunteers an answer or attempts a difficult question without excessive fear of making mistakes.',
  },
  {
    code: 'cooperation',
    name: 'Cooperation',
    order: 4,
    description: 'Evaluates the student’s ability to work respectfully with classmates and teachers.',
    example: 'The student shares materials, participates in group activities and helps classmates appropriately.',
  },
  {
    code: 'classroom_participation',
    name: 'Classroom Participation',
    order: 5,
    description: 'Evaluates meaningful involvement in classroom learning activities. Recognize different forms of participation.',
    example: 'The student answers questions, completes classroom tasks, participates in discussions or contributes through written work.',
  },
  {
    code: 'homework_completion',
    name: 'Homework Completion',
    order: 6,
    description: 'Evaluates the student’s consistency in completing assigned homework. Consider access to resources and support at home.',
    example: 'The student regularly completes homework and makes a reasonable effort to follow instructions.',
  },
  {
    code: 'communication_skills',
    name: 'Communication Skills',
    order: 7,
    description: 'Evaluates the student’s ability to communicate ideas, questions and needs clearly in age-appropriate ways.',
    example: 'The student can explain an answer, ask for help or describe a problem to the teacher.',
  },
] as const

export type BehaviourCode = (typeof OFFICIAL_BEHAVIOUR_PARAMETERS)[number]['code']

export function describeBehaviourRating(rating: number): string {
  if (rating <= 2) return 'Requires significant support'
  if (rating <= 4) return 'Needs improvement'
  if (rating <= 6) return 'Developing satisfactorily'
  if (rating <= 8) return 'Very good'
  return 'Excellent'
}

export type MarkStatus = 'present' | 'absent' | 'not_applicable'

export interface AcademicMarkEntry {
  subjectCode: SubjectCode
  examCode: ExamCode
  marksObtained: number | null // null = blank/not entered; 0 = actual zero
  status: MarkStatus
  updatedAt?: string
}

export interface AcademicGradeEntry {
  subjectCode: GradedSubjectCode
  examCode: ExamCode
  gradeObtained: SchoolGrade | null
  updatedAt?: string
}

export interface MonthlyProgressEntry {
  monthCode: MonthCode
  academicProgress: string
  remarks: string
  updatedAt?: string
}

export interface SkillDevelopmentEntry {
  skillCode: SkillCode
  rating: SkillRating | null
  updatedAt?: string
}

export interface BehaviourDevelopmentEntry {
  parameterCode: BehaviourCode
  rating: number | null // 1..10 integer
  updatedAt?: string
}

export interface TeacherMonthlyRemarkEntry {
  monthCode: MonthCode
  remark: string
  updatedAt: string
}

export interface ParentFeedbackRecord {
  feedbackText: string
  sourceType: 'teacher_transcribed'
  recordedByName: string
  recordedAt: string | null
  history: Array<{
    feedbackText: string
    recordedByName: string
    recordedAt: string
  }>
}

export interface OverallProgressRecord {
  beginningOfSession: string
  midSessionProgress: string
  endOfSessionProgress: string
  updatedAt?: string
}

export interface StudentPortfolio {
  id: string
  studentId: string
  institutionId: string
  academicSessionId: string
  classId: string
  sectionId: string | null
  // Section 1 fields
  studentName: string
  parentName: string
  admissionNo: string
  className: string
  sectionName: string
  rollNo: string
  dateOfBirth: string // YYYY-MM-DD
  house?: string
  contactPhone?: string
  homeAddress?: string
  classTeacherName: string
  // Section 2
  academicMarks: AcademicMarkEntry[]
  academicGrades: AcademicGradeEntry[]
  // Section 3
  monthlyProgress: MonthlyProgressEntry[]
  // Section 4
  skills: SkillDevelopmentEntry[]
  // Section 5
  behaviour: BehaviourDevelopmentEntry[]
  // Section 6 (exactly 3)
  strengths: [string, string, string]
  // Section 7 (exactly 3)
  improvementAreas: [string, string, string]
  // Section 8
  teacherMonthlyRemarks: TeacherMonthlyRemarkEntry[]
  // Section 9
  parentFeedback: ParentFeedbackRecord
  // Section 10
  overallProgress: OverallProgressRecord
  // Metadata
  updatedAt: string
  createdAt: string
  version: number
}

export interface Institution {
  id: string
  name: string
  code: string
  address: string
  academicSupportThresholdPct: number // Configurable threshold e.g. 60%
  requiredNarrativeFields: {
    requireStrengths: boolean
    requireImprovementAreas: boolean
    requireMonthlyRemarks: boolean
    requireParentFeedback: boolean
    requireEndOfSession: boolean
  }
}

export interface UserProfile {
  id: string
  institutionId: string
  email: string
  fullName: string
  role: UserRole
  isActive: boolean
}

export interface AcademicSession {
  id: string
  institutionId: string
  name: string // e.g. "2026–27"
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  isActive: boolean
}

export interface SchoolClass {
  id: string
  institutionId: string
  name: string // e.g. "8"
  displayOrder: number
}

export interface ClassSection {
  id: string
  institutionId: string
  classId: string
  name: string // e.g. "A"
}

export interface ClassTeacherAssignment {
  id: string
  institutionId: string
  teacherId: string
  teacherName: string
  classId: string
  className: string
  sectionId: string | null
  sectionName: string
  academicSessionId: string
  sessionName: string
}

export interface ExamConfiguration {
  id: string
  institutionId: string
  academicSessionId: string
  classId: string
  examCode: ExamCode
  subjectCode: SubjectCode | 'all'
  maxMarks: number
  isDue: boolean
}

export interface AuditLogEntry {
  id: string
  institutionId: string
  actorId: string
  actorName: string
  action: string
  entityType: string
  entityId: string
  summary: string
  createdAt: string
}

export type SectionStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Not Yet Due'

export interface PortfolioCompletionSummary {
  currentCompletionPct: number
  annualCompletionPct: number
  overallStatus: 'Not Started' | 'In Progress' | 'Completed'
  sectionStatuses: Record<number, SectionStatus>
  missingItems: string[]
  monthlyCompletedCount: number
  monthlyExpectedCount: number
  monthlyPendingCount: number
  skillsCompletedCount: number
  behaviourCompletedCount: number
  examsCompletedCount: number
}
