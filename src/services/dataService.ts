import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { readStoredJson, sanitizeText, writeStoredJson } from '@/lib/utils'
import {
  DEMO_CLASS_ID,
  DEMO_INSTITUTION_ID,
  DEMO_SECTION_ID,
  DEMO_SESSION_ID,
  DEMO_TEACHER_ID,
  createDemoPortfolios,
  demoAssignments,
  demoAuditLogs,
  demoClasses,
  demoExamConfigs,
  demoInstitution,
  demoProfiles,
  demoSections,
  demoSessions,
} from '@/services/demoData'
import {
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  PROGRESS_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  type AcademicSession,
  type AuditLogEntry,
  type ClassSection,
  type ClassTeacherAssignment,
  type ExamConfiguration,
  type Institution,
  type SchoolClass,
  type StudentPortfolio,
  type UserProfile,
  type UserRole,
} from '@/types/domain'

const STORAGE_KEY = 'classpulse_local_store_v1'
const DEMO_SEED_VERSION = 6
const CLASS8_SHEET_PORTFOLIOS = new Map(
  (import.meta.env.DEV ? createDemoPortfolios() : []).map((portfolio) => [portfolio.rollNo, portfolio])
)

interface LocalStoreState {
  institution: Institution
  profiles: UserProfile[]
  sessions: AcademicSession[]
  classes: SchoolClass[]
  sections: ClassSection[]
  assignments: ClassTeacherAssignment[]
  examConfigs: ExamConfiguration[]
  portfolios: StudentPortfolio[]
  auditLogs: AuditLogEntry[]
  seedVersion?: number
}

function normalizeStoredPortfolio(portfolio: StudentPortfolio): StudentPortfolio {
  const academicMarks = [...(portfolio.academicMarks ?? [])]
  if (portfolio.institutionId === DEMO_INSTITUTION_ID && portfolio.className === '8') {
    const sheetMarks = CLASS8_SHEET_PORTFOLIOS.get(portfolio.rollNo)?.academicMarks.filter(
      (mark) => mark.examCode === 'ut1'
    ) ?? []
    for (const sheetMark of sheetMarks) {
      const index = academicMarks.findIndex(
        (mark) => mark.examCode === 'ut1' && mark.subjectCode === sheetMark.subjectCode
      )
      if (index === -1) {
        academicMarks.push(sheetMark)
      } else if ((academicMarks[index].marksObtained ?? null) === null && sheetMark.marksObtained !== null) {
        academicMarks[index] = sheetMark
      }
    }
  }
  return {
    ...portfolio,
    academicMarks,
    classTeacherName: portfolio.classTeacherName === 'Sulochana Pathak'
      ? 'Sulochana Tripathi'
      : portfolio.classTeacherName,
    parentFeedback: portfolio.parentFeedback?.recordedByName === 'Sulochana Pathak'
      ? { ...portfolio.parentFeedback, recordedByName: 'Sulochana Tripathi' }
      : portfolio.parentFeedback,
    admissionNo: portfolio.admissionNo ?? '',
    academicGrades: portfolio.academicGrades ?? [],
  }
}

function getInitialStore(): LocalStoreState {
  const defaults: LocalStoreState = {
    institution: demoInstitution,
    profiles: demoProfiles,
    sessions: demoSessions,
    classes: demoClasses,
    sections: demoSections,
    assignments: demoAssignments,
    examConfigs: demoExamConfigs,
    portfolios: import.meta.env.DEV && import.meta.env.MODE !== 'test' ? createDemoPortfolios() : [],
    auditLogs: demoAuditLogs,
    seedVersion: DEMO_SEED_VERSION,
  }
  const saved = readStoredJson<LocalStoreState | null>(STORAGE_KEY, null)
  if (!saved) return defaults
  const legacyDemoCode = saved.institution.code === 'SVPS-DEMO'
  const currentSeed = saved.seedVersion === DEMO_SEED_VERSION
  const legacyClassId = '33333333-3333-3333-3333-333333333334'
  const legacyTeacherId = '55555555-5555-5555-5555-555555555556'
  const legacySessionId = '22222222-2222-2222-2222-222222222223'
  if (currentSeed) {
    return {
      ...saved,
      examConfigs: saved.examConfigs.map((config) =>
        config.classId === DEMO_CLASS_ID && config.academicSessionId === DEMO_SESSION_ID &&
        (config.examCode === 'ut1' || config.examCode === 'ut2')
          ? { ...config, maxMarks: 20 }
          : config
      ),
      profiles: saved.profiles.map((profile) => profile.fullName === 'Sulochana Pathak'
        ? { ...profile, fullName: 'Sulochana Tripathi' }
        : profile),
      assignments: saved.assignments.map((assignment) => assignment.teacherName === 'Sulochana Pathak'
        ? { ...assignment, teacherName: 'Sulochana Tripathi' }
        : assignment),
      portfolios: saved.portfolios
        .filter((portfolio) => !/^portfolio-8-\d+$/.test(portfolio.id))
        .map(normalizeStoredPortfolio),
    }
  }

  if (!legacyDemoCode && saved.institution.code !== demoInstitution.code) {
    return {
      ...saved,
      profiles: saved.profiles
        .filter((profile) => profile.id !== legacyTeacherId && profile.id !== '66666666-6666-6666-6666-666666666666')
        .map((profile) => profile.id === DEMO_TEACHER_ID ? demoProfiles[0] : profile),
      sessions: saved.sessions
        .filter((session) => session.id !== legacySessionId)
        .map((session) => session.id === DEMO_SESSION_ID ? demoSessions[0] : session),
      classes: saved.classes
        .filter((schoolClass) => schoolClass.id !== legacyClassId)
        .map((schoolClass) => schoolClass.id === DEMO_CLASS_ID ? demoClasses[0] : schoolClass),
      sections: saved.sections.filter((section) => section.classId !== DEMO_CLASS_ID && section.classId !== legacyClassId),
      assignments: [
        ...saved.assignments.filter((assignment) => assignment.classId !== DEMO_CLASS_ID && assignment.classId !== legacyClassId),
        demoAssignments[0],
      ],
      examConfigs: saved.examConfigs.filter((config) => config.classId !== DEMO_CLASS_ID && config.classId !== legacyClassId),
      portfolios: saved.portfolios
        .filter((portfolio) => !/^portfolio-8-\d+$/.test(portfolio.id) && portfolio.classId !== legacyClassId)
        .map(normalizeStoredPortfolio),
      seedVersion: DEMO_SEED_VERSION,
    }
  }

    return {
      ...defaults,
      ...saved,
      institution: demoInstitution,
      profiles: demoProfiles,
      classes: demoClasses,
      assignments: demoAssignments,
      examConfigs: demoExamConfigs,
      portfolios: import.meta.env.DEV && import.meta.env.MODE !== 'test' ? createDemoPortfolios() : [],
      seedVersion: DEMO_SEED_VERSION,
    }
}

let store: LocalStoreState = getInitialStore()

function persistStore() {
  writeStoredJson(STORAGE_KEY, store)
}

async function getRemotePortfolios(user: UserProfile): Promise<StudentPortfolio[]> {
  const client = supabase
  if (!client) throw new Error('Supabase is not configured.')

  const load = async () => {
    const { data, error } = await client
      .from('classpulse_portfolio_records')
      .select('payload')
      .eq('institution_id', user.institutionId)
    if (error) throw new Error(error.message)
    return (data ?? []).map((row) => row.payload as StudentPortfolio)
  }

  const portfolios = await load()
  return portfolios.sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))
}

export function resetDemoStore() {
  store = {
    institution: demoInstitution,
    profiles: demoProfiles,
    sessions: demoSessions,
    classes: demoClasses,
    sections: demoSections,
    assignments: demoAssignments,
    examConfigs: demoExamConfigs,
    portfolios: import.meta.env.DEV && import.meta.env.MODE !== 'test' ? createDemoPortfolios() : [],
    auditLogs: demoAuditLogs,
    seedVersion: DEMO_SEED_VERSION,
  }
  persistStore()
}

function shouldUseRemote(): boolean {
  return isSupabaseConfigured && Boolean(supabase)
}

export function createEmptyPortfolio(params: {
  studentName: string
  parentName: string
  admissionNo?: string
  rollNo: string
  dateOfBirth: string
  classId: string
  className: string
  sectionId: string | null
  sectionName: string
  classTeacherName: string
  academicSessionId: string
  institutionId: string
}): StudentPortfolio {
  const id = crypto.randomUUID ? crypto.randomUUID() : `portfolio-${Date.now()}-${Math.random()}`
  const now = new Date().toISOString()

  return {
    id,
    studentId: `student-${id}`,
    institutionId: params.institutionId,
    academicSessionId: params.academicSessionId,
    classId: params.classId,
    sectionId: params.sectionId,
    studentName: sanitizeText(params.studentName),
    parentName: sanitizeText(params.parentName),
    admissionNo: sanitizeText(params.admissionNo ?? ''),
    className: params.className,
    sectionName: params.sectionName,
    rollNo: sanitizeText(params.rollNo),
    dateOfBirth: params.dateOfBirth,
    classTeacherName: params.classTeacherName,
    academicMarks: OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_SUBJECTS.map((subject) => ({
        subjectCode: subject.code,
        examCode: exam.code,
        marksObtained: null,
        status: 'present' as const,
      }))
    ),
    academicGrades: OFFICIAL_EXAMS.flatMap((exam) =>
      OFFICIAL_GRADED_SUBJECTS.map((subject) => ({
        subjectCode: subject.code,
        examCode: exam.code,
        gradeObtained: null,
      }))
    ),
    monthlyProgress: PROGRESS_MONTHS.map((m) => ({
      monthCode: m.code,
      academicProgress: '',
      remarks: '',
    })),
    skills: OFFICIAL_SKILLS.map((s) => ({
      skillCode: s.code,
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
      recordedByName: params.classTeacherName,
      recordedAt: null,
      history: [],
    },
    overallProgress: {
      beginningOfSession: '',
      midSessionProgress: '',
      endOfSessionProgress: '',
    },
    createdAt: now,
    updatedAt: now,
    version: 1,
  }
}

export const dataService = {
  // Institution & Config
  async getInstitution(): Promise<Institution> {
    if (shouldUseRemote()) {
      try {
        const { data, error } = await supabase!.from('institutions').select('*').limit(1).maybeSingle()
        if (!error && data) {
          return {
            id: data.id,
            name: data.name,
            code: data.code,
            address: data.address,
            academicSupportThresholdPct: Number(data.academic_support_threshold_pct),
            requiredNarrativeFields: data.required_narrative_fields,
          }
        }
      } catch {
        // fallback to store
      }
    }
    return store.institution
  },

  async updateInstitution(updates: Partial<Institution>): Promise<Institution> {
    store.institution = { ...store.institution, ...updates }
    persistStore()
    return store.institution
  },

  async getActiveSession(): Promise<AcademicSession> {
    if (shouldUseRemote()) {
      const sessions = await this.getSessions()
      const active = sessions.find((session) => session.isActive) ?? sessions[0]
      if (active) return active
    }
    return store.sessions.find((s) => s.isActive) ?? store.sessions[0]
  },

  async getSessions(): Promise<AcademicSession[]> {
    if (shouldUseRemote()) {
      try {
        const { data, error } = await supabase!
          .from('academic_sessions')
          .select('id,institution_id,name,start_date,end_date,is_active')
          .order('start_date')
        if (!error && data && data.length > 0) {
          return data.map((session) => ({
            id: session.id,
            institutionId: session.institution_id,
            name: session.name,
            startDate: session.start_date,
            endDate: session.end_date,
            isActive: session.is_active,
          }))
        }
      } catch {
        // fallback
      }
    }
    return store.sessions
  },

  async getClasses(): Promise<SchoolClass[]> {
    if (shouldUseRemote()) {
      try {
        const { data, error } = await supabase!
          .from('classes')
          .select('id,institution_id,name,display_order')
          .order('display_order')
        if (!error && data && data.length > 0) {
          return data.map((schoolClass) => ({
            id: schoolClass.id,
            institutionId: schoolClass.institution_id,
            name: schoolClass.name,
            displayOrder: schoolClass.display_order,
          }))
        }
      } catch {
        // fallback
      }
    }
    return store.classes
  },

  async getSections(classId?: string): Promise<ClassSection[]> {
    if (shouldUseRemote()) {
      try {
        let query = supabase!.from('sections').select('id,institution_id,class_id,name').order('name')
        if (classId) query = query.eq('class_id', classId)
        const { data, error } = await query
        if (!error && data) {
          return data.map((section) => ({
            id: section.id,
            institutionId: section.institution_id,
            classId: section.class_id,
            name: section.name,
          }))
        }
      } catch {
        // fallback
      }
    }
    return classId ? store.sections.filter((s) => s.classId === classId) : store.sections
  },

  async getProfiles(): Promise<UserProfile[]> {
    if (shouldUseRemote()) {
      try {
        const { data, error } = await supabase!
          .from('profiles')
          .select('id,institution_id,email,full_name,role,is_active')
          .order('full_name')
        if (!error && data && data.length > 0) {
          return data.map((profile) => ({
            id: profile.id,
            institutionId: profile.institution_id,
            email: profile.email,
            fullName: profile.full_name,
            role: profile.role,
            isActive: profile.is_active,
          }))
        }
      } catch {
        // fallback
      }
    }
    return store.profiles
  },

  async getAssignments(teacherId?: string): Promise<ClassTeacherAssignment[]> {
    if (shouldUseRemote()) {
      try {
        let query = supabase!
          .from('class_teacher_assignments')
          .select('id,institution_id,teacher_id,class_id,section_id,academic_session_id,teacher:profiles!class_teacher_assignments_teacher_id_fkey(full_name),schoolClass:classes!class_teacher_assignments_class_id_fkey(name),section:sections!class_teacher_assignments_section_id_fkey(name),session:academic_sessions!class_teacher_assignments_academic_session_id_fkey(name)')
        if (teacherId) query = query.eq('teacher_id', teacherId)
        const { data, error } = await query
        if (!error && data && data.length > 0) {
          return data.map((assignment) => ({
            id: assignment.id,
            institutionId: assignment.institution_id,
            teacherId: assignment.teacher_id,
            teacherName: assignment.teacher[0]?.full_name ?? '',
            classId: assignment.class_id,
            className: assignment.schoolClass[0]?.name ?? '',
            sectionId: assignment.section_id,
            sectionName: assignment.section?.[0]?.name ?? '',
            academicSessionId: assignment.academic_session_id,
            sessionName: assignment.session[0]?.name ?? '',
          }))
        }
      } catch {
        // fallback
      }
    }
    if (teacherId) {
      return store.assignments.filter((a) => a.teacherId === teacherId)
    }
    return store.assignments
  },

  async getExamConfigs(classId = DEMO_CLASS_ID): Promise<ExamConfiguration[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('examination_configurations')
        .select('id,institution_id,academic_session_id,class_id,exam_code,subject_code,max_marks,is_due,academic_sessions!inner(is_active)')
        .eq('class_id', classId)
        .eq('academic_sessions.is_active', true)
      if (error) throw new Error(error.message)
      return data.map((config) => ({
        id: config.id,
        institutionId: config.institution_id,
        academicSessionId: config.academic_session_id,
        classId: config.class_id,
        examCode: config.exam_code,
        subjectCode: config.subject_code,
        maxMarks: Number(config.max_marks),
        isDue: config.is_due,
      }))
    }
    return store.examConfigs.filter((c) => c.classId === classId)
  },

  async updateExamConfig(configId: string, maxMarks: number): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('examination_configurations')
        .update({ max_marks: maxMarks })
        .eq('id', configId)
        .select('id')
        .single()
      if (error) throw new Error(error.message)
      return
    }
    store.examConfigs = store.examConfigs.map((c) =>
      c.id === configId ? { ...c, maxMarks } : c
    )
    persistStore()
  },

  // Portfolios (enforces teacher assignment authorization)
  async getAuthorizedPortfolios(user: UserProfile): Promise<StudentPortfolio[]> {
    if (shouldUseRemote()) return getRemotePortfolios(user)
    if (user.role !== 'class_teacher') {
      return store.portfolios.filter((p) => p.institutionId === user.institutionId)
    }
    const assignments = store.assignments.filter(
      (a) => a.teacherId === user.id && a.institutionId === user.institutionId
    )
    return store.portfolios.filter((p) =>
      assignments.some(
        (a) =>
          a.classId === p.classId &&
          a.sectionId === p.sectionId &&
          a.academicSessionId === p.academicSessionId
      )
    )
  },

  async getPortfolioById(portfolioId: string, user: UserProfile): Promise<StudentPortfolio | null> {
    const authorized = await this.getAuthorizedPortfolios(user)
    return (
      authorized.find((p) => p.id === portfolioId || p.studentId === portfolioId) ?? null
    )
  },

  async createStudentPortfolio(
    input: {
      studentName: string
      parentName: string
      admissionNo?: string
      rollNo: string
      dateOfBirth: string
      classId?: string
      sectionId?: string | null
    },
    user: UserProfile
  ): Promise<StudentPortfolio> {
    if (user.role === 'administrator') {
      throw new Error('Administrator accounts are read-only.')
    }
    const assignments = await this.getAssignments(
      user.role === 'class_teacher' ? user.id : undefined
    )
    const targetAssignment =
      assignments.find(
        (a) =>
          (!input.classId || a.classId === input.classId) &&
          (!input.sectionId || a.sectionId === input.sectionId)
      ) ?? assignments[0]

    if (!targetAssignment) {
      throw new Error('No authorized class assignment found for creating a student.')
    }

    const normalizedRoll = sanitizeText(input.rollNo).toLowerCase()
    const currentPortfolios = await this.getAuthorizedPortfolios(user)
    const duplicate = currentPortfolios.some(
      (p) =>
        p.classId === targetAssignment.classId &&
        p.sectionId === targetAssignment.sectionId &&
        p.academicSessionId === targetAssignment.academicSessionId &&
        p.rollNo.trim().toLowerCase() === normalizedRoll
    )
    if (duplicate) {
      throw new Error(
        `Roll No. "${input.rollNo}" already exists in Class ${targetAssignment.className}${targetAssignment.sectionName ? `, Section ${targetAssignment.sectionName}` : ''}.`
      )
    }

    const created = createEmptyPortfolio({
      studentName: input.studentName,
      parentName: input.parentName,
      admissionNo: input.admissionNo,
      rollNo: input.rollNo,
      dateOfBirth: input.dateOfBirth,
      classId: targetAssignment.classId,
      className: targetAssignment.className,
      sectionId: targetAssignment.sectionId,
      sectionName: targetAssignment.sectionName,
      classTeacherName: targetAssignment.teacherName,
      academicSessionId: targetAssignment.academicSessionId,
      institutionId: user.institutionId,
    })

    if (shouldUseRemote()) {
      const { error } = await supabase!.from('classpulse_portfolio_records').insert({
        institution_id: user.institutionId,
        portfolio_id: created.id,
        roll_no: created.rollNo,
        payload: created,
      })
      if (error) throw new Error(error.message)
      return created
    }

    store.portfolios = [created, ...store.portfolios]
    store.auditLogs = [
      {
        id: `audit-${Date.now()}`,
        institutionId: user.institutionId,
        actorId: user.id,
        actorName: user.fullName,
        action: 'CREATE_STUDENT',
        entityType: 'student_portfolio',
        entityId: created.id,
        summary: `Registered student ${created.studentName} (Roll No. ${created.rollNo})`,
        createdAt: new Date().toISOString(),
      },
      ...store.auditLogs,
    ]
    persistStore()
    return created
  },

  async bulkImportStudents(
    rows: Array<{ studentName: string; parentName: string; rollNo: string; dateOfBirth: string; admissionNo?: string }>,
    user: UserProfile
  ): Promise<{ imported: number; skipped: Array<{ rollNo: string; reason: string }> }> {
    let imported = 0
    const skipped: Array<{ rollNo: string; reason: string }> = []
    for (const row of rows) {
      try {
        await this.createStudentPortfolio(row, user)
        imported += 1
      } catch (err) {
        skipped.push({
          rollNo: row.rollNo,
          reason: err instanceof Error ? err.message : 'Validation error',
        })
      }
    }
    return { imported, skipped }
  },

  async savePortfolio(
    updated: StudentPortfolio,
    user: UserProfile,
    expectedVersion?: number
  ): Promise<StudentPortfolio> {
    if (user.role === 'administrator') {
      throw new Error('Administrator accounts are read-only.')
    }
    if (shouldUseRemote()) {
      const { data: current, error: readError } = await supabase!
        .from('classpulse_portfolio_records')
        .select('version')
        .eq('institution_id', user.institutionId)
        .eq('portfolio_id', updated.id)
        .maybeSingle()
      if (readError) throw new Error(readError.message)
      if (!current) throw new Error('Portfolio not found or access denied.')

      const currentVersion = Number(current.version)
      const expected = expectedVersion ?? updated.version
      if (currentVersion !== expected) {
        throw new Error('Conflict: Newer changes were saved elsewhere. Reload before overwriting.')
      }

      const saved: StudentPortfolio = {
        ...updated,
        studentName: sanitizeText(updated.studentName),
        parentName: sanitizeText(updated.parentName),
        admissionNo: sanitizeText(updated.admissionNo ?? ''),
        rollNo: sanitizeText(updated.rollNo),
        updatedAt: new Date().toISOString(),
        version: currentVersion + 1,
      }
      const { data, error } = await supabase!
        .from('classpulse_portfolio_records')
        .update({ payload: saved, roll_no: saved.rollNo, version: saved.version, updated_at: saved.updatedAt })
        .eq('institution_id', user.institutionId)
        .eq('portfolio_id', saved.id)
        .eq('version', currentVersion)
        .select('portfolio_id')
        .maybeSingle()
      if (error) throw new Error(error.message)
      if (!data) throw new Error('Conflict: Newer changes were saved elsewhere. Reload before overwriting.')
      return saved
    }

    const existing = store.portfolios.find((p) => p.id === updated.id)
    if (!existing) {
      throw new Error('Portfolio not found.')
    }

    // Authorization check
    if (user.role === 'class_teacher') {
      const hasAssignment = store.assignments.some(
        (a) =>
          a.teacherId === user.id &&
          a.classId === existing.classId &&
          a.sectionId === existing.sectionId &&
          a.academicSessionId === existing.academicSessionId
      )
      if (!hasAssignment) {
        throw new Error('Unauthorized: You are not assigned to this class.')
      }
    } else if (existing.institutionId !== user.institutionId) {
      throw new Error('Unauthorized: Cross-institution access denied.')
    }

    // Roll number uniqueness check
    const normalizedRoll = sanitizeText(updated.rollNo).toLowerCase()
    const rollConflict = store.portfolios.some(
      (p) =>
        p.id !== updated.id &&
        p.classId === updated.classId &&
        p.sectionId === updated.sectionId &&
        p.academicSessionId === updated.academicSessionId &&
        p.rollNo.trim().toLowerCase() === normalizedRoll
    )
    if (rollConflict) {
      throw new Error(`Roll No. "${updated.rollNo}" is already assigned to another student.`)
    }

    if (expectedVersion !== undefined && existing.version !== expectedVersion) {
      throw new Error('Conflict: Newer changes were saved elsewhere. Reload before overwriting.')
    }

    const saved: StudentPortfolio = {
      ...updated,
      studentName: sanitizeText(updated.studentName),
      parentName: sanitizeText(updated.parentName),
      admissionNo: sanitizeText(updated.admissionNo ?? ''),
      rollNo: sanitizeText(updated.rollNo),
      updatedAt: new Date().toISOString(),
      version: existing.version + 1,
    }

    store.portfolios = store.portfolios.map((p) => (p.id === saved.id ? saved : p))
    store.auditLogs = [
      {
        id: `audit-${Date.now()}`,
        institutionId: user.institutionId,
        actorId: user.id,
        actorName: user.fullName,
        action: 'UPDATE_PORTFOLIO',
        entityType: 'student_portfolio',
        entityId: saved.id,
        summary: `Saved portfolio updates for ${saved.studentName}`,
        createdAt: new Date().toISOString(),
      },
      ...store.auditLogs.slice(0, 99),
    ]
    persistStore()
    return saved
  },

  async bulkSavePortfolios(
    updates: StudentPortfolio[],
    user: UserProfile
  ): Promise<StudentPortfolio[]> {
    const results: StudentPortfolio[] = []
    for (const item of updates) {
      const saved = await this.savePortfolio(item, user)
      results.push(saved)
    }
    return results
  },

  // Admin actions
  async addClass(name: string): Promise<SchoolClass> {
    const created: SchoolClass = {
      id: `class-${Date.now()}`,
      institutionId: DEMO_INSTITUTION_ID,
      name: sanitizeText(name),
      displayOrder: store.classes.length + 1,
    }
    store.classes = [...store.classes, created]
    persistStore()
    return created
  },

  async addSection(classId: string, name: string): Promise<ClassSection> {
    const created: ClassSection = {
      id: `section-${Date.now()}`,
      institutionId: DEMO_INSTITUTION_ID,
      classId,
      name: sanitizeText(name).toUpperCase(),
    }
    store.sections = [...store.sections, created]
    persistStore()
    return created
  },

  async assignTeacher(params: {
    teacherId: string
    classId: string
    sectionId: string | null
  }): Promise<ClassTeacherAssignment> {
    const teacher = store.profiles.find((p) => p.id === params.teacherId)
    const cls = store.classes.find((c) => c.id === params.classId)
    const sec = params.sectionId ? store.sections.find((s) => s.id === params.sectionId) : null
    const session = store.sessions.find((s) => s.isActive) ?? store.sessions[0]
    if (!teacher || !cls || (params.sectionId && !sec)) {
      throw new Error('Invalid teacher, class, or section.')
    }
    const created: ClassTeacherAssignment = {
      id: `assign-${Date.now()}`,
      institutionId: DEMO_INSTITUTION_ID,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      classId: cls.id,
      className: cls.name,
      sectionId: sec?.id ?? null,
      sectionName: sec?.name ?? '',
      academicSessionId: session.id,
      sessionName: session.name,
    }
    store.assignments = [...store.assignments, created]
    persistStore()
    return created
  },

  async addTeacherProfile(
    fullName: string,
    email: string,
    role: UserRole = 'class_teacher',
    actor?: UserProfile | null
  ): Promise<UserProfile> {
    if (actor && actor.role !== 'superadministrator') {
      throw new Error('Only Super Admin can add user profiles.')
    }
    const cleanName = sanitizeText(fullName)
    const cleanEmail = sanitizeText(email).toLowerCase()
    if (!cleanName || !cleanEmail) {
      throw new Error('Full name and email are required.')
    }

    const existingProfiles = await this.getProfiles()
    if (existingProfiles.some((p) => p.email.toLowerCase() === cleanEmail)) {
      throw new Error(`A profile with email "${cleanEmail}" already exists.`)
    }

    const created: UserProfile = {
      id: crypto.randomUUID ? crypto.randomUUID() : `teacher-${Date.now()}`,
      institutionId: actor?.institutionId ?? DEMO_INSTITUTION_ID,
      email: cleanEmail,
      fullName: cleanName,
      role,
      isActive: true,
    }

    if (shouldUseRemote()) {
      const { error } = await supabase!.from('profiles').insert({
        id: created.id,
        institution_id: created.institutionId,
        email: created.email,
        full_name: created.fullName,
        role: created.role,
        is_active: created.isActive,
      })
      if (error) {
        throw new Error(
          error.message.includes('foreign key')
            ? 'Provision the user in Supabase Authentication first, then link their profile.'
            : error.message
        )
      }
      return created
    }

    store.profiles = [...store.profiles, created]
    persistStore()
    return created
  },

  async updateProfile(
    profileId: string,
    updates: {
      fullName?: string
      email?: string
      role?: UserRole
      isActive?: boolean
    },
    actor?: UserProfile | null
  ): Promise<UserProfile> {
    if (actor && actor.role !== 'superadministrator') {
      throw new Error('Only Super Admin can update user profiles.')
    }

    const existingProfiles = await this.getProfiles()
    const target = existingProfiles.find((p) => p.id === profileId)
    if (!target) {
      throw new Error('Profile not found.')
    }

    const nextEmail =
      updates.email !== undefined ? sanitizeText(updates.email).toLowerCase() : target.email
    const nextName =
      updates.fullName !== undefined ? sanitizeText(updates.fullName) : target.fullName
    if (!nextName || !nextEmail) {
      throw new Error('Full name and email cannot be empty.')
    }

    if (
      existingProfiles.some(
        (p) => p.id !== profileId && p.email.toLowerCase() === nextEmail
      )
    ) {
      throw new Error(`Another profile already uses "${nextEmail}".`)
    }

    const updated: UserProfile = {
      ...target,
      fullName: nextName,
      email: nextEmail,
      role: updates.role ?? target.role,
      isActive: updates.isActive ?? target.isActive,
    }

    if (shouldUseRemote()) {
      const { error } = await supabase!
        .from('profiles')
        .update({
          full_name: updated.fullName,
          email: updated.email,
          role: updated.role,
          is_active: updated.isActive,
        })
        .eq('id', profileId)
      if (error) throw new Error(error.message)
      return updated
    }

    store.profiles = store.profiles.map((p) => (p.id === profileId ? updated : p))
    store.assignments = store.assignments.map((a) =>
      a.teacherId === profileId ? { ...a, teacherName: updated.fullName } : a
    )
    persistStore()
    return updated
  },

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    return store.auditLogs
  },
}

export { DEMO_CLASS_ID, DEMO_INSTITUTION_ID, DEMO_SECTION_ID, DEMO_SESSION_ID, DEMO_TEACHER_ID }
