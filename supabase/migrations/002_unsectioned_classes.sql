-- Allow class assignments and enrollments without a named section.
ALTER TABLE public.class_teacher_assignments
  ALTER COLUMN section_id DROP NOT NULL;

ALTER TABLE public.student_enrollments
  ALTER COLUMN section_id DROP NOT NULL;

ALTER TABLE public.class_teacher_assignments
  DROP CONSTRAINT IF EXISTS class_teacher_assignments_section_id_fkey;
ALTER TABLE public.class_teacher_assignments
  ADD CONSTRAINT class_teacher_assignments_section_id_fkey
  FOREIGN KEY (section_id) REFERENCES public.sections(id) ON DELETE SET NULL;

ALTER TABLE public.student_enrollments
  DROP CONSTRAINT IF EXISTS student_enrollments_section_id_fkey;
ALTER TABLE public.student_enrollments
  ADD CONSTRAINT student_enrollments_section_id_fkey
  FOREIGN KEY (section_id) REFERENCES public.sections(id) ON DELETE SET NULL;

DO $$
DECLARE
  constraint_row RECORD;
BEGIN
  FOR constraint_row IN
    SELECT conrelid::regclass AS table_name, conname
    FROM pg_constraint
    WHERE contype = 'u'
      AND conrelid IN (
        'public.class_teacher_assignments'::regclass,
        'public.student_enrollments'::regclass
      )
      AND pg_get_constraintdef(oid) ILIKE '%section_id%'
  LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', constraint_row.table_name, constraint_row.conname);
  END LOOP;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_assignments_class_section_session_teacher
  ON public.class_teacher_assignments (
    class_id,
    COALESCE(section_id, '00000000-0000-0000-0000-000000000000'::uuid),
    academic_session_id,
    teacher_id
  );

CREATE UNIQUE INDEX IF NOT EXISTS idx_enrollments_class_section_session_roll
  ON public.student_enrollments (
    class_id,
    COALESCE(section_id, '00000000-0000-0000-0000-000000000000'::uuid),
    academic_session_id,
    roll_no
  );

CREATE OR REPLACE FUNCTION public.can_access_portfolio(target_portfolio_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.student_portfolios sp
    JOIN public.student_enrollments se ON se.id = sp.enrollment_id
    JOIN public.profiles p
      ON p.id = auth.uid()
      AND p.institution_id = sp.institution_id
      AND p.is_active = true
    WHERE sp.id = target_portfolio_id
      AND (
        p.role = 'administrator'
        OR EXISTS (
          SELECT 1
          FROM public.class_teacher_assignments cta
          WHERE cta.teacher_id = auth.uid()
            AND cta.institution_id = sp.institution_id
            AND cta.class_id = se.class_id
            AND (cta.section_id IS NULL OR cta.section_id IS NOT DISTINCT FROM se.section_id)
            AND cta.academic_session_id = se.academic_session_id
        )
      )
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;
