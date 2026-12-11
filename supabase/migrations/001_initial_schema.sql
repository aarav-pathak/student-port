-- ClassPulse — Student Portfolio & Academic Progress Management System
-- Migration 001: Complete Relational Schema, Constraints, Indexes, and Row Level Security

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Institutions
CREATE TABLE IF NOT EXISTS public.institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL DEFAULT '',
  academic_support_threshold_pct NUMERIC(5,2) NOT NULL DEFAULT 60.00 CHECK (academic_support_threshold_pct >= 0 AND academic_support_threshold_pct <= 100),
  required_narrative_fields JSONB NOT NULL DEFAULT '{"requireStrengths": true, "requireImprovementAreas": true, "requireMonthlyRemarks": false, "requireParentFeedback": false, "requireEndOfSession": false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Profiles (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('administrator', 'class_teacher')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (institution_id, email)
);

-- 3. Academic Sessions
CREATE TABLE IF NOT EXISTS public.academic_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_date > start_date),
  UNIQUE (institution_id, name)
);

-- 4. Classes
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (institution_id, name)
);

-- 5. Sections
CREATE TABLE IF NOT EXISTS public.sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (class_id, name)
);

-- 6. Class Teacher Assignments (class-wise, not subject-wise)
CREATE TABLE IF NOT EXISTS public.class_teacher_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  academic_session_id UUID NOT NULL REFERENCES public.academic_sessions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (class_id, section_id, academic_session_id, teacher_id)
);

-- 7. Students
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL CHECK (char_length(trim(student_name)) > 0),
  parent_name TEXT NOT NULL DEFAULT '',
  admission_no TEXT NOT NULL DEFAULT '',
  date_of_birth DATE CHECK (date_of_birth IS NULL OR date_of_birth <= CURRENT_DATE),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Student Enrollments (unique roll number per class, section, session)
CREATE TABLE IF NOT EXISTS public.student_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  academic_session_id UUID NOT NULL REFERENCES public.academic_sessions(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  roll_no TEXT NOT NULL CHECK (char_length(trim(roll_no)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, academic_session_id),
  UNIQUE (class_id, section_id, academic_session_id, roll_no)
);

-- 9. Student Portfolios (exactly 1 per enrollment & session)
CREATE TABLE IF NOT EXISTS public.student_portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  enrollment_id UUID NOT NULL UNIQUE REFERENCES public.student_enrollments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  academic_session_id UUID NOT NULL REFERENCES public.academic_sessions(id) ON DELETE CASCADE,
  class_teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, academic_session_id)
);

-- 10. Examination Configurations (exam-specific & subject-specific max marks)
CREATE TABLE IF NOT EXISTS public.examination_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  academic_session_id UUID NOT NULL REFERENCES public.academic_sessions(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  exam_code TEXT NOT NULL CHECK (exam_code IN ('ut1', 'half_yearly', 'ut2', 'annual')),
  subject_code TEXT NOT NULL CHECK (subject_code IN ('all', 'english', 'hindi', 'mathematics', 'science', 'social_studies', 'computer', 'gk', 'sanskrit', 'art')),
  max_marks NUMERIC(6,2) NOT NULL CHECK (max_marks > 0),
  is_due BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (academic_session_id, class_id, exam_code, subject_code)
);

-- 11. Section 2: Academic Progress Records
CREATE TABLE IF NOT EXISTS public.academic_progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  subject_code TEXT NOT NULL CHECK (subject_code IN ('english', 'hindi', 'mathematics', 'science', 'social_studies', 'computer', 'gk', 'sanskrit', 'art')),
  exam_code TEXT NOT NULL CHECK (exam_code IN ('ut1', 'half_yearly', 'ut2', 'annual')),
  marks_obtained NUMERIC(6,2) CHECK (marks_obtained IS NULL OR marks_obtained >= 0),
  grade_obtained TEXT CHECK (grade_obtained IS NULL OR grade_obtained IN ('A', 'B', 'C')),
  CHECK (grade_obtained IS NULL OR marks_obtained IS NULL),
  status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'not_applicable')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, subject_code, exam_code)
);

-- 12. Section 3: Monthly Progress Records (11 prescribed months, excluding June)
CREATE TABLE IF NOT EXISTS public.monthly_progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  month_code TEXT NOT NULL CHECK (month_code IN ('april', 'may', 'july', 'august', 'september', 'october', 'november', 'december', 'january', 'february', 'march')),
  academic_progress TEXT NOT NULL DEFAULT '',
  remarks TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, month_code)
);

-- 13. Section 4: Skill Development Records
CREATE TABLE IF NOT EXISTS public.skill_development_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  skill_code TEXT NOT NULL CHECK (skill_code IN ('reading', 'writing', 'speaking', 'listening', 'mathematical_skills', 'creative_skills')),
  rating TEXT CHECK (rating IS NULL OR rating IN ('Excellent', 'Good', 'Needs Improvement')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, skill_code)
);

-- 14. Section 5: Behaviour & Personality Development Records
CREATE TABLE IF NOT EXISTS public.behaviour_development_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  parameter_code TEXT NOT NULL CHECK (parameter_code IN ('discipline', 'punctuality', 'confidence', 'cooperation', 'classroom_participation', 'homework_completion', 'communication_skills')),
  rating INT CHECK (rating IS NULL OR (rating >= 1 AND rating <= 10)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, parameter_code)
);

-- 15. Section 6: Student's Strengths (exactly 3 positions)
CREATE TABLE IF NOT EXISTS public.student_strengths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  position INT NOT NULL CHECK (position IN (1, 2, 3)),
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, position)
);

-- 16. Section 7: Areas Requiring Improvement (exactly 3 positions)
CREATE TABLE IF NOT EXISTS public.student_improvement_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  position INT NOT NULL CHECK (position IN (1, 2, 3)),
  content TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, position)
);

-- 17. Section 8: Teacher's Monthly Remarks
CREATE TABLE IF NOT EXISTS public.teacher_monthly_remarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  month_code TEXT NOT NULL CHECK (month_code IN ('april', 'may', 'july', 'august', 'september', 'october', 'november', 'december', 'january', 'february', 'march')),
  remark TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (portfolio_id, month_code)
);

-- 18. Section 9: Parent's Feedback (teacher-transcribed with history)
CREATE TABLE IF NOT EXISTS public.parent_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL UNIQUE REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  feedback_text TEXT NOT NULL DEFAULT '',
  source_type TEXT NOT NULL DEFAULT 'teacher_transcribed' CHECK (source_type = 'teacher_transcribed'),
  recorded_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  recorded_by_name TEXT NOT NULL DEFAULT '',
  recorded_at TIMESTAMPTZ,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. Section 10: Overall Progress & Achievement
CREATE TABLE IF NOT EXISTS public.overall_progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id UUID NOT NULL UNIQUE REFERENCES public.student_portfolios(id) ON DELETE CASCADE,
  beginning_of_session TEXT NOT NULL DEFAULT '',
  mid_session_progress TEXT NOT NULL DEFAULT '',
  end_of_session_progress TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. Reporting Schedules
CREATE TABLE IF NOT EXISTS public.reporting_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  academic_session_id UUID NOT NULL REFERENCES public.academic_sessions(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  due_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_lookup ON public.student_enrollments(institution_id, academic_session_id, class_id, section_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_session ON public.student_portfolios(institution_id, academic_session_id);
CREATE INDEX IF NOT EXISTS idx_assignments_teacher ON public.class_teacher_assignments(teacher_id, academic_session_id);
CREATE INDEX IF NOT EXISTS idx_academic_marks_portfolio ON public.academic_progress_records(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_monthly_progress_portfolio ON public.monthly_progress_records(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_skill_records_portfolio ON public.skill_development_records(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_behaviour_records_portfolio ON public.behaviour_development_records(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_institution ON public.audit_logs(institution_id, created_at DESC);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_institutions_updated_at BEFORE UPDATE ON public.institutions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_portfolios_updated_at BEFORE UPDATE ON public.student_portfolios FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_academic_updated_at BEFORE UPDATE ON public.academic_progress_records FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_monthly_updated_at BEFORE UPDATE ON public.monthly_progress_records FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper authorization functions for RLS
CREATE OR REPLACE FUNCTION public.current_user_institution_id()
RETURNS UUID AS $$
  SELECT institution_id FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_institution_admin(target_institution_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND institution_id = target_institution_id
      AND role = 'administrator'
      AND is_active = true
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.can_access_portfolio(target_portfolio_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.student_portfolios sp
    JOIN public.student_enrollments se ON se.id = sp.enrollment_id
    JOIN public.profiles p ON p.id = auth.uid() AND p.institution_id = sp.institution_id AND p.is_active = true
    WHERE sp.id = target_portfolio_id
      AND (
        p.role = 'administrator'
        OR EXISTS (
          SELECT 1 FROM public.class_teacher_assignments cta
          WHERE cta.teacher_id = auth.uid()
            AND cta.institution_id = sp.institution_id
            AND cta.class_id = se.class_id
            AND cta.section_id = se.section_id
            AND cta.academic_session_id = se.academic_session_id
        )
      )
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable Row Level Security on all tables
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.examination_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_development_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.behaviour_development_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_strengths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_improvement_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_monthly_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.overall_progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reporting_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users read own institution" ON public.institutions
  FOR SELECT USING (id = public.current_user_institution_id());

CREATE POLICY "Admins update own institution" ON public.institutions
  FOR UPDATE USING (public.is_institution_admin(id));

CREATE POLICY "Users read institution profiles" ON public.profiles
  FOR SELECT USING (institution_id = public.current_user_institution_id());

CREATE POLICY "Admins manage institution profiles" ON public.profiles
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Institution members read sessions" ON public.academic_sessions
  FOR SELECT USING (institution_id = public.current_user_institution_id());

CREATE POLICY "Admins manage sessions" ON public.academic_sessions
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Institution members read classes" ON public.classes
  FOR SELECT USING (institution_id = public.current_user_institution_id());

CREATE POLICY "Admins manage classes" ON public.classes
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Institution members read sections" ON public.sections
  FOR SELECT USING (institution_id = public.current_user_institution_id());

CREATE POLICY "Admins manage sections" ON public.sections
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Teachers read own assignments or admins read all" ON public.class_teacher_assignments
  FOR SELECT USING (
    institution_id = public.current_user_institution_id()
    AND (teacher_id = auth.uid() OR public.is_institution_admin(institution_id))
  );

CREATE POLICY "Admins manage assignments" ON public.class_teacher_assignments
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Authorized access to portfolios" ON public.student_portfolios
  FOR ALL USING (public.can_access_portfolio(id));

CREATE POLICY "Authorized access to academic records" ON public.academic_progress_records
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to monthly records" ON public.monthly_progress_records
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to skill records" ON public.skill_development_records
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to behaviour records" ON public.behaviour_development_records
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to strengths" ON public.student_strengths
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to improvement areas" ON public.student_improvement_areas
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to teacher monthly remarks" ON public.teacher_monthly_remarks
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to parent feedback" ON public.parent_feedback
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Authorized access to overall progress" ON public.overall_progress_records
  FOR ALL USING (public.can_access_portfolio(portfolio_id));

CREATE POLICY "Institution members read exam configs" ON public.examination_configurations
  FOR SELECT USING (institution_id = public.current_user_institution_id());

CREATE POLICY "Admins manage exam configs" ON public.examination_configurations
  FOR ALL USING (public.is_institution_admin(institution_id));

CREATE POLICY "Admins read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_institution_admin(institution_id));

CREATE POLICY "Authenticated insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (institution_id = public.current_user_institution_id());
