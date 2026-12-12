-- Set the 2026–27 Class 8 limits used for mark entry and percentages.
INSERT INTO public.examination_configurations (
  institution_id, academic_session_id, class_id, exam_code, subject_code, max_marks, is_due
)
SELECT
  school_class.institution_id, session.id, school_class.id,
  limits.exam_code, limits.subject_code, limits.max_marks, limits.is_due
FROM public.classes AS school_class
JOIN public.academic_sessions AS session ON session.institution_id = school_class.institution_id
CROSS JOIN (
  VALUES
    ('ut1', 'all', 80, true),
    ('ut1', 'computer', 50, true),
    ('ut1', 'gk', 50, true),
    ('half_yearly', 'all', 80, true),
    ('half_yearly', 'computer', 50, true),
    ('half_yearly', 'gk', 50, true),
    ('ut2', 'all', 20, true),
    ('annual', 'all', 80, false),
    ('annual', 'computer', 50, false),
    ('annual', 'gk', 50, false)
) AS limits(exam_code, subject_code, max_marks, is_due)
WHERE school_class.id = '33333333-3333-3333-3333-333333333333'
  AND session.id = '22222222-2222-2222-2222-222222222222'
ON CONFLICT (academic_session_id, class_id, exam_code, subject_code)
DO UPDATE SET max_marks = EXCLUDED.max_marks, updated_at = now();
