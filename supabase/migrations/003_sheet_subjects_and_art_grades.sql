ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS admission_no TEXT NOT NULL DEFAULT '';

ALTER TABLE public.examination_configurations
  DROP CONSTRAINT IF EXISTS examination_configurations_subject_code_check;

ALTER TABLE public.examination_configurations
  ADD CONSTRAINT examination_configurations_subject_code_check
  CHECK (subject_code IN ('all', 'english', 'hindi', 'mathematics', 'evs', 'science', 'social_studies', 'computer', 'gk', 'sanskrit', 'art'));

ALTER TABLE public.academic_progress_records
  ADD COLUMN IF NOT EXISTS grade_obtained TEXT;

ALTER TABLE public.academic_progress_records
  DROP CONSTRAINT IF EXISTS academic_progress_records_subject_code_check;

ALTER TABLE public.academic_progress_records
  ADD CONSTRAINT academic_progress_records_subject_code_check
  CHECK (subject_code IN ('english', 'hindi', 'mathematics', 'evs', 'science', 'social_studies', 'computer', 'gk', 'sanskrit', 'art'));
