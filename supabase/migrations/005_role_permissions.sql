ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('administrator', 'superadministrator', 'class_teacher'));

CREATE OR REPLACE FUNCTION public.is_institution_admin(target_institution_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND institution_id = target_institution_id
      AND role IN ('administrator', 'superadministrator')
      AND is_active = true
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_institution_superadmin(target_institution_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND institution_id = target_institution_id
      AND role = 'superadministrator'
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
        p.role IN ('administrator', 'superadministrator')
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

CREATE OR REPLACE FUNCTION public.can_edit_portfolio(target_portfolio_id UUID)
RETURNS BOOLEAN AS $$
  SELECT public.can_access_portfolio(target_portfolio_id)
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role IN ('superadministrator', 'class_teacher')
        AND is_active = true
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

DROP POLICY IF EXISTS "Admins update own institution" ON public.institutions;
CREATE POLICY "Superadmins update own institution" ON public.institutions
  FOR UPDATE USING (public.is_institution_superadmin(id))
  WITH CHECK (public.is_institution_superadmin(id));

DROP POLICY IF EXISTS "Admins manage institution profiles" ON public.profiles;
CREATE POLICY "Superadmins manage institution profiles" ON public.profiles
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Admins manage sessions" ON public.academic_sessions;
CREATE POLICY "Superadmins manage sessions" ON public.academic_sessions
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Admins manage classes" ON public.classes;
CREATE POLICY "Superadmins manage classes" ON public.classes
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Admins manage sections" ON public.sections;
CREATE POLICY "Superadmins manage sections" ON public.sections
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Admins manage assignments" ON public.class_teacher_assignments;
CREATE POLICY "Superadmins manage assignments" ON public.class_teacher_assignments
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Admins manage exam configs" ON public.examination_configurations;
CREATE POLICY "Superadmins manage exam configs" ON public.examination_configurations
  FOR ALL USING (public.is_institution_superadmin(institution_id))
  WITH CHECK (public.is_institution_superadmin(institution_id));

DROP POLICY IF EXISTS "Authenticated insert audit logs" ON public.audit_logs;
CREATE POLICY "Editors insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (
    institution_id = public.current_user_institution_id()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND role IN ('class_teacher', 'superadministrator')
        AND is_active = true
    )
  );

DROP POLICY IF EXISTS "Authorized access to portfolios" ON public.student_portfolios;
CREATE POLICY "Authorized read access" ON public.student_portfolios
  FOR SELECT USING (public.can_access_portfolio(id));
CREATE POLICY "Superadmins create portfolios" ON public.student_portfolios
  FOR INSERT WITH CHECK (public.is_institution_superadmin(institution_id));
CREATE POLICY "Authorized update access" ON public.student_portfolios
  FOR UPDATE USING (public.can_edit_portfolio(id))
  WITH CHECK (public.can_edit_portfolio(id));
CREATE POLICY "Authorized delete access" ON public.student_portfolios
  FOR DELETE USING (public.can_edit_portfolio(id));

DROP POLICY IF EXISTS "Authorized access to academic records" ON public.academic_progress_records;
DROP POLICY IF EXISTS "Authorized access to monthly records" ON public.monthly_progress_records;
DROP POLICY IF EXISTS "Authorized access to skill records" ON public.skill_development_records;
DROP POLICY IF EXISTS "Authorized access to behaviour records" ON public.behaviour_development_records;
DROP POLICY IF EXISTS "Authorized access to strengths" ON public.student_strengths;
DROP POLICY IF EXISTS "Authorized access to improvement areas" ON public.student_improvement_areas;
DROP POLICY IF EXISTS "Authorized access to teacher monthly remarks" ON public.teacher_monthly_remarks;
DROP POLICY IF EXISTS "Authorized access to parent feedback" ON public.parent_feedback;
DROP POLICY IF EXISTS "Authorized access to overall progress" ON public.overall_progress_records;

CREATE POLICY "Authorized read access" ON public.academic_progress_records
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.academic_progress_records
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.academic_progress_records
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.academic_progress_records
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.monthly_progress_records
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.monthly_progress_records
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.monthly_progress_records
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.monthly_progress_records
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.skill_development_records
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.skill_development_records
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.skill_development_records
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.skill_development_records
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.behaviour_development_records
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.behaviour_development_records
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.behaviour_development_records
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.behaviour_development_records
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.student_strengths
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.student_strengths
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.student_strengths
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.student_strengths
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.student_improvement_areas
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.student_improvement_areas
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.student_improvement_areas
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.student_improvement_areas
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.teacher_monthly_remarks
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.teacher_monthly_remarks
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.teacher_monthly_remarks
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.teacher_monthly_remarks
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.parent_feedback
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.parent_feedback
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.parent_feedback
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.parent_feedback
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

CREATE POLICY "Authorized read access" ON public.overall_progress_records
  FOR SELECT USING (public.can_access_portfolio(portfolio_id));
CREATE POLICY "Authorized insert access" ON public.overall_progress_records
  FOR INSERT WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized update access" ON public.overall_progress_records
  FOR UPDATE USING (public.can_edit_portfolio(portfolio_id)) WITH CHECK (public.can_edit_portfolio(portfolio_id));
CREATE POLICY "Authorized delete access" ON public.overall_progress_records
  FOR DELETE USING (public.can_edit_portfolio(portfolio_id));

DROP POLICY IF EXISTS "Active school members create portfolio records" ON public.classpulse_portfolio_records;
DROP POLICY IF EXISTS "Active school members update portfolio records" ON public.classpulse_portfolio_records;
CREATE POLICY "Editors create portfolio records" ON public.classpulse_portfolio_records
  FOR INSERT TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
      AND p.role IN ('class_teacher', 'superadministrator')
  ));
CREATE POLICY "Editors update portfolio records" ON public.classpulse_portfolio_records
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
      AND p.role IN ('class_teacher', 'superadministrator')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
      AND p.role IN ('class_teacher', 'superadministrator')
  ));
