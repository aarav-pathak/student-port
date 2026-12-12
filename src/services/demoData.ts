import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  type AcademicSession,
  type AuditLogEntry,
  type ClassSection,
  type ClassTeacherAssignment,
  type ExamConfiguration,
  type Institution,
  type SchoolClass,
  type SchoolGrade,
  type StudentPortfolio,
  type SubjectCode,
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
    email: 'admin@gmail.com',
    fullName: 'Sulochana Tripathi',
    role: 'administrator',
    isActive: true,
  },
  {
    id: DEMO_SUPERADMIN_ID,
    institutionId: DEMO_INSTITUTION_ID,
    email: 'superadmin@gmail.com',
    fullName: 'Sulochana Tripathi',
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
  { id: 'cfg-ut1', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'ut1', subjectCode: 'all', maxMarks: 25, isDue: false },
  { id: 'cfg-hy', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'half_yearly', subjectCode: 'all', maxMarks: 80, isDue: true },
  { id: 'cfg-hy-comp', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'half_yearly', subjectCode: 'computer', maxMarks: 50, isDue: true },
  { id: 'cfg-hy-gk', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'half_yearly', subjectCode: 'gk', maxMarks: 50, isDue: true },
  { id: 'cfg-ut2', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'ut2', subjectCode: 'all', maxMarks: 20, isDue: true },
  { id: 'cfg-ann', institutionId: DEMO_INSTITUTION_ID, academicSessionId: DEMO_SESSION_ID, classId: DEMO_CLASS_ID, examCode: 'annual', subjectCode: 'all', maxMarks: 100, isDue: false },
]

interface RealStudentRow {
  rollNo: string
  studentName: string
  parentName: string
  admissionNo: string
  // [English, Hindi, Mathematics, Science, S.St, Computer, G.K., Sanskrit]
  halfYearly: [number | null, number | null, number | null, number | null, number | null, number | null, number | null, number | null]
  artGrade: SchoolGrade | null
  ut2: [number | null, number | null, number | null, number | null, number | null, number | null, number | null, number | null]
}

// Exact 23 Class-8 students transcribed from Delhi World Public School, Banda sheets (no fabricated/mock data).
const CLASS8_STUDENTS: RealStudentRow[] = [
  {
    rollNo: '1',
    studentName: 'Akriti Singh',
    parentName: 'Mr. Dharmveer; Mrs. Anuradha',
    admissionNo: '2024/290',
    halfYearly: [55, 61, 17, null, 38, 26, 13, 31],
    artGrade: 'B',
    ut2: [16, 16, 7, 11, 12, 17, 8, 15],
  },
  {
    rollNo: '2',
    studentName: 'Akshat Kasaundhan',
    parentName: 'Mr. Rahul Gupta; Mrs. Kirti Gupta',
    admissionNo: '2022/91',
    halfYearly: [72, 70, 50, 65, 66, 32, 33, 60],
    artGrade: 'B',
    ut2: [19, 19, 14, 15, 20, 18, 19, 19],
  },
  {
    rollNo: '3',
    studentName: 'Aniket Singh',
    parentName: 'Mr. Shiv Vijay Singh; Mrs. Archana Singh',
    admissionNo: '2024/262',
    halfYearly: [40, 65, 28, 32, 36, 22, 23, 54],
    artGrade: 'B',
    ut2: [12, 16, 7, 13, 16, 18, 11, 18],
  },
  {
    rollNo: '4',
    studentName: 'Aman Gupta',
    parentName: 'Mr. Dinesh Gupta; Mrs. Tilka Gupta',
    admissionNo: '2022/63',
    halfYearly: [72, 79, 48, 73, 74, 40, 23, 76],
    artGrade: 'A',
    ut2: [17, 20, 16, 17, 18, 20, 14, 19],
  },
  {
    rollNo: '5',
    studentName: 'Ayansh Mishra',
    parentName: 'Mr. Jitendra K. Mishra; Mrs. Pinki Mishra',
    admissionNo: '2022/105',
    halfYearly: [65, 58, 27, 51, 45, 31, 20, 47],
    artGrade: 'B',
    ut2: [17, 14, 9, 16, 16, 19, 8, 18],
  },
  {
    rollNo: '6',
    studentName: 'Deepak Singh',
    parentName: 'Mr. Vikram Singh; Mrs. Lata Singh',
    admissionNo: '2024/246',
    halfYearly: [68, 75, 43, 52, 57, 24, 42, 56],
    artGrade: 'A',
    ut2: [16, 20, 12, 11, 18, 19, 17, 20],
  },
  {
    rollNo: '7',
    studentName: 'Kirti Chaudhari',
    parentName: 'Mr. Abhilash Kumar; Mrs. Saroj Kumari',
    admissionNo: '2021/40',
    halfYearly: [73, 78, 56, 70, 69, 38, 28, 75],
    artGrade: 'A',
    ut2: [19, 16, 11, 20, 17, 20, 12, 17],
  },
  {
    rollNo: '8',
    studentName: 'Mahi Yadav',
    parentName: 'Mr. Chandilal Yadav; Mrs. Sumanlata',
    admissionNo: '2023/142',
    halfYearly: [60, 65, 27, 45, 50, 30, 14, null],
    artGrade: 'A',
    ut2: [17, 19, 16, 13, 15, 19, 15, 17],
  },
  {
    rollNo: '9',
    studentName: 'Pari Dixit',
    parentName: 'Mr. Rohit Dixit; Mrs. Mohani Dixit',
    admissionNo: '2024/298',
    halfYearly: [63, 70, 27, 44, 48, 29, 5, 46],
    artGrade: 'B',
    ut2: [17, 19, 12, 9, 18, 17, 7, 16],
  },
  {
    rollNo: '10',
    studentName: 'Pranav',
    parentName: 'Mr. Jag Prasad Yadav; Mrs. Mamta Yadaw',
    admissionNo: '2023/134',
    halfYearly: [66, 80, 53, 57, 75, 44, 50, 79],
    artGrade: 'B',
    ut2: [16, 20, 14, 18, 19, 20, 16, 19],
  },
  {
    rollNo: '11',
    studentName: 'Preetam Singh',
    parentName: 'Mr. Raj Kumar Singh; Mrs. Rama Singh',
    admissionNo: '2023/173',
    halfYearly: [33, 59, 13, 27, 41, 19, 20, 38],
    artGrade: 'B',
    ut2: [17, 19, 7, 9, 11, 15, 7, 16],
  },
  {
    rollNo: '12',
    studentName: 'Pinki Singh',
    parentName: 'Mr. Karan Singh; Mrs. Hema Singh',
    admissionNo: '2024/313',
    halfYearly: [47, 57, 29, 35, 30, 19, 8, 44],
    artGrade: 'A',
    ut2: [11, 16, 7, 14, 12, 18, 13, 17],
  },
  {
    rollNo: '13',
    studentName: 'Rishabh Mishra',
    parentName: 'Mr. Dharmendra Mishra; Mrs. Babli Mishra',
    admissionNo: '2022/122',
    halfYearly: [35, 48, 11, 34, 22, 15, 25, 22],
    artGrade: 'B',
    ut2: [9, 13, 7, 7, 8, 17, 10, 11],
  },
  {
    rollNo: '14',
    studentName: 'Satyarth Singh',
    parentName: 'Mr. Ram Gopal; Mrs. Vinita Devi',
    admissionNo: '2022/72',
    halfYearly: [78, 76, 40, 80, 76, 42, 44, 77],
    artGrade: 'B',
    ut2: [20, 20, 12, 20, 20, 20, 18, 18],
  },
  {
    rollNo: '15',
    studentName: 'Shagun Tomar',
    parentName: 'Mr. Bhanu Pratap Tomar; Mrs. Kalpana Tomar',
    admissionNo: '2025/381',
    halfYearly: [68, 69, 29, 56, 53, 14, 27, 44],
    artGrade: 'A',
    ut2: [15, 14, 1, 15, 16, 19, 16, 18],
  },
  {
    rollNo: '16',
    studentName: 'Utkarsh Mishra',
    parentName: 'Mr. Vijay Mishra; Mrs. Aradhana Mishra',
    admissionNo: '2022/126',
    halfYearly: [62, 71, 35, 53, 44, 29, 35, 61],
    artGrade: 'B',
    ut2: [19, 16, 10, 15, 18, 19, 11, 19],
  },
  {
    rollNo: '17',
    studentName: 'Yuvraj Gupta',
    parentName: 'Mr. Ritesh Gupta; Mrs. Annu Gupta',
    admissionNo: '2024/242',
    halfYearly: [67, 70, 27, 64, 72, 34, 44, 66],
    artGrade: 'B',
    ut2: [18, 20, 10, 20, 19, 19, null, 18],
  },
  {
    rollNo: '18',
    studentName: 'Jay Karan',
    parentName: 'Mr. Vinay Prakash; Mrs. Poonam Devi',
    admissionNo: '2024/330',
    halfYearly: [null, 49, 15, 40, 27, null, 8, null],
    artGrade: 'C',
    ut2: [15, 14, 7, 10, 13, 15, 13, null],
  },
  {
    rollNo: '19',
    studentName: 'Mohd. Ibraheem',
    parentName: 'Mr. Sayyad Jamal; Mrs. Farzana',
    admissionNo: '2025/347',
    halfYearly: [44, 73, 11, 44, 27, 12, 34, 21],
    artGrade: 'B',
    ut2: [10, 1, 10, 12, 14, 16, 7, 10],
  },
  {
    rollNo: '20',
    studentName: 'Vinayak Gupta',
    parentName: 'Mr. Dev K. Gupta; Mrs. Arti Gupta',
    admissionNo: '2026/426',
    halfYearly: [72, 73, 46, 63, 61, 42, 45, 74],
    artGrade: 'B',
    ut2: [17, 19, 15, 13, 17, 19, 16, 17],
  },
  {
    rollNo: '21',
    studentName: 'Nitin Yadav',
    parentName: 'Mr. Rajkumar Yadav; Mrs. Rajkumari Yadav',
    admissionNo: '2026/458',
    halfYearly: [39, 74, 20, 25, 36, 18, 15, 45],
    artGrade: 'A',
    ut2: [9, 16, 11, 8, 9, 19, 10, 12],
  },
  {
    rollNo: '22',
    studentName: 'Ujjwal Saini',
    parentName: 'Mr. Shyam Bhawan Saini; Mrs. Nirmala Saini',
    admissionNo: '2026/461',
    halfYearly: [27, 56, 12, 21, 17, 14, 2, 35],
    artGrade: 'B',
    ut2: [11, 15, 7, 12, 8, 14, 9, null],
  },
  {
    rollNo: '23',
    studentName: 'Ansh Prasad',
    parentName: 'Mr. Madhusudan Prasad; Mrs. Sumitra Prasad',
    admissionNo: '2026/478',
    halfYearly: [34, 57, 11, 36, 27, 18, 17, 30],
    artGrade: 'B',
    ut2: [11, 9, 7, 8, 11, 14, 9, 14],
  },
]

const SUBJECT_ORDER: SubjectCode[] = [
  'english',
  'hindi',
  'mathematics',
  'science',
  'social_studies',
  'computer',
  'gk',
  'sanskrit',
]

const CLASS8_UT1_MARKS: Record<string, Array<number | null>> = {
  '1': [14, 19, 12, 18, 16, 19, null, null],
  '2': [14, 19, 12, 18, 16, 20, null, null],
  '3': [9, null, 8, 15, null, 15, null, null],
  '4': [17, 20, 15, 19, 15, 20, null, null],
  '5': [11, 17, 10, 14, 15, 18, null, null],
  '6': [12, 19, 12, 17, 14, 20, null, null],
  '7': [16, 20, 9, 18, 17, 18, null, null],
  '8': [13, 19, 11, 19, 15, 20, null, null],
  '9': [13, 19, 11, 18, 17, 19, null, null],
  '10': [17, 20, 15, 20, 18, 20, null, null],
  '11': [8, 17, 5, 14, 12, 18, null, null],
  '12': [null, 19, null, null, 15, null, null, null],
  '13': [11, 18, 6, 12, 11, 17, null, null],
  '14': [17, 20, 18, 20, 19, 18, null, null],
  '15': [13, 17, 7, 19, 10, 18, null, null],
  '16': [16, 19, 13, 18, 16, 19, null, null],
  '17': [13, 20, 9, 19, 17, 20, null, null],
  '18': [8, 18, null, null, 13, null, null, null],
  '19': [12, 19, 5, 19, 12, 17, null, null],
  '20': [17, 19, 9, 17, 15, null, null, null],
  '21': [4, 17, 7, 17, 14, 20, null, null],
  '22': [4, 16, 4, null, 11, 5, null, null],
  '23': [9, 16, 3, 13, 12, 16, null, null],
}

export function createDemoPortfolios(): StudentPortfolio[] {
  return CLASS8_STUDENTS.map((s) => {
    const academicMarks = OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_SUBJECTS.map((subject) => {
        const sIdx = SUBJECT_ORDER.indexOf(subject.code)
        let marksObtained: number | null = null
        if (exam.code === 'ut1') {
          marksObtained = CLASS8_UT1_MARKS[s.rollNo][sIdx] ?? null
        } else if (exam.code === 'half_yearly') {
          marksObtained = s.halfYearly[sIdx] ?? null
        } else if (exam.code === 'ut2') {
          marksObtained = s.ut2[sIdx] ?? null
        }
        return {
          subjectCode: subject.code,
          examCode: exam.code,
          marksObtained,
          status: 'present' as const,
        }
      })
    )

    const academicGrades = OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_GRADED_SUBJECTS.map((subject) => ({
        subjectCode: subject.code,
        examCode: exam.code,
        gradeObtained: exam.code === 'half_yearly' ? s.artGrade : null,
      }))
    )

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
      dateOfBirth: '',
      classTeacherName: 'Sulochana Tripathi',
      academicMarks,
      academicGrades,
      monthlyProgress: OFFICIAL_MONTHS.map((m) => ({
        monthCode: m.code,
        academicProgress: '',
        remarks: '',
      })),
      skills: OFFICIAL_SKILLS.map((sk) => ({
        skillCode: sk.code,
        rating: null,
      })),
      behaviour: OFFICIAL_BEHAVIOUR_PARAMETERS.map((b) => ({
        parameterCode: b.code,
        rating: null,
      })),
      strengths: ['', '', ''],
      improvementAreas: ['', '', ''],
      teacherMonthlyRemarks: [],
      parentFeedback: {
        feedbackText: '',
        sourceType: 'teacher_transcribed',
        recordedByName: 'Sulochana Tripathi',
        recordedAt: null,
        history: [],
      },
      overallProgress: {
        beginningOfSession: '',
        midSessionProgress: '',
        endOfSessionProgress: '',
      },
      createdAt: '2026-08-10T09:00:00.000Z',
      updatedAt: '2026-11-03T10:00:00.000Z',
      version: 1,
    }
  })
}

export const demoAuditLogs: AuditLogEntry[] = []
