UPDATE public.profiles
SET full_name = 'Sulochana Tripathi', updated_at = now()
WHERE full_name = 'Sulochana Pathak';

UPDATE public.classpulse_portfolio_records
SET payload = jsonb_set(
  jsonb_set(payload, '{classTeacherName}', to_jsonb('Sulochana Tripathi'::text), true),
  '{parentFeedback,recordedByName}',
  CASE
    WHEN payload #>> '{parentFeedback,recordedByName}' = 'Sulochana Pathak'
      THEN to_jsonb('Sulochana Tripathi'::text)
    ELSE COALESCE(payload #> '{parentFeedback,recordedByName}', 'null'::jsonb)
  END,
  true
)
WHERE payload->>'classTeacherName' = 'Sulochana Pathak'
   OR payload #>> '{parentFeedback,recordedByName}' = 'Sulochana Pathak';
