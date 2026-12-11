-- Store each portfolio atomically while keeping access scoped to active school members.
CREATE TABLE IF NOT EXISTS public.classpulse_portfolio_records (
  institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
  portfolio_id TEXT NOT NULL,
  roll_no TEXT NOT NULL CHECK (char_length(trim(roll_no)) > 0),
  payload JSONB NOT NULL CHECK (jsonb_typeof(payload) = 'object'),
  version INT NOT NULL DEFAULT 1 CHECK (version > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (institution_id, portfolio_id),
  UNIQUE (institution_id, roll_no),
  CHECK (payload->>'rollNo' = roll_no)
);

ALTER TABLE public.classpulse_portfolio_records ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.classpulse_portfolio_records TO authenticated;

CREATE POLICY "Active school members read portfolio records"
  ON public.classpulse_portfolio_records FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
  ));

CREATE POLICY "Active school members create portfolio records"
  ON public.classpulse_portfolio_records FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
  ));

CREATE POLICY "Active school members update portfolio records"
  ON public.classpulse_portfolio_records FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.institution_id = classpulse_portfolio_records.institution_id
      AND p.is_active = true
  ));

INSERT INTO public.institutions (id, name, code, address)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Delhi World Public School, Banda',
  'DWPS-BANDA',
  'Banda'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.academic_sessions (id, institution_id, name, start_date, end_date, is_active)
SELECT
  '22222222-2222-2222-2222-222222222222',
  id,
  '2026–27',
  '2026-04-01',
  '2027-03-31',
  true
FROM public.institutions
WHERE code = 'DWPS-BANDA'
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.classes (id, institution_id, name, display_order)
SELECT '33333333-3333-3333-3333-333333333333', id, '8', 8
FROM public.institutions
WHERE code = 'DWPS-BANDA'
ON CONFLICT (id) DO NOTHING;
