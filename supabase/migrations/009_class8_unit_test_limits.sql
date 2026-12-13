-- Both Class 8 unit tests are out of 20 in every subject.
UPDATE public.examination_configurations
SET max_marks = 20, updated_at = now()
WHERE class_id = '33333333-3333-3333-3333-333333333333'
  AND academic_session_id = '22222222-2222-2222-2222-222222222222'
  AND exam_code IN ('ut1', 'ut2')
  AND max_marks <> 20;
